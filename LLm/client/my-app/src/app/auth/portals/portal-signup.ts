import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, BankingRegistration, TermsVersion } from '../../auth-service';
import { Helper } from '../../helper';
import {
  AuthPortalConfig,
  BANKING_SIGNUP_STEPS,
  BANKING_UI_ONLY,
  BankingSignupStep,
  PortalField,
  getAuthPortal,
  getBankingStepNumber,
} from './auth-portal.config';

const BANKING_DEMO_OTP = '123456';

const BANKING_DEMO_TERMS: TermsVersion = {
  id: 0,
  version: '1.0-demo',
  content:
    'Demo terms for banking onboarding UI preview. Replace with live terms from the API when backend integration is enabled.',
  is_active: true,
  created_at: new Date().toISOString(),
};

interface KycFileState {
  name: string;
  data: string;
}

@Component({
  selector: 'app-portal-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './portal-signup.html',
  styleUrls: ['./portal-signup.css', '../auth-shared.css'],
})
export class PortalSignup implements OnInit {
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  portal!: AuthPortalConfig;
  signupForm!: FormGroup;
  otpForm!: FormGroup;
  fields: PortalField[] = [];
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  showTermsModal = false;
  activeTerms: TermsVersion | null = null;

  isBankingWizard = false;
  bankingUiOnly = BANKING_UI_ONLY;
  bankingSteps: BankingSignupStep[] = BANKING_SIGNUP_STEPS;
  currentStep = 1;
  registrationId: number | null = null;
  registeredEmail = '';
  registeredMobile = '';
  accountNumber = '';
  branchCode = '';
  otpSubmitted = false;
  isResendingOtp = false;
  isProcessingBranch = false;

  kycFiles: Record<'idProof' | 'addressProof' | 'photo', KycFileState | null> = {
    idProof: null,
    addressProof: null,
    photo: null,
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
    private helper: Helper
  ) {
    this.otpForm = this.fb.group({
      digits: this.fb.array(
        Array.from({ length: 6 }, () =>
          this.fb.control('', [Validators.required, Validators.pattern(/^[0-9]$/)])
        )
      ),
    });
  }

  get otpDigits(): FormArray {
    return this.otpForm.get('digits') as FormArray;
  }

  ngOnInit(): void {
    const portalId = this.route.snapshot.data['portalId'] as string;
    const portal = getAuthPortal(portalId);

    if (!portal) {
      this.router.navigate(['/auth']);
      return;
    }

    this.portal = portal;
    this.fields = portal.signupFields;
    this.isBankingWizard = portal.id === 'banking';

    if (this.isBankingWizard && this.bankingUiOnly) {
      this.activeTerms = BANKING_DEMO_TERMS;
    }

    this.buildForm();

    this.authService.getActiveTerms().subscribe({
      next: (res) => {
        if (res.success) {
          this.activeTerms = res.terms;
        }
      },
      error: () => {
        if (!this.activeTerms) {
          this.helper.showError('Unable to load terms and conditions.');
        }
      },
    });
  }

  isInvalid(field: string): boolean {
    const control = this.signupForm.get(field);
    if (!control || !control.touched) {
      return false;
    }

    if (field === 'confirmPassword' && this.signupForm.hasError('passwordMismatch')) {
      return true;
    }

    return control.invalid;
  }

  isStepDone(stepId: number): boolean {
    return stepId < this.currentStep;
  }

  isStepActive(stepId: number): boolean {
    return stepId === this.currentStep;
  }

  openTermsModal(): void {
    if (this.activeTerms) {
      this.showTermsModal = true;
    }
  }

  closeTermsModal(): void {
    this.showTermsModal = false;
  }

  onSubmit(): void {
    if (!this.isBankingWizard) {
      this.submitStandardRegistration();
      return;
    }

    this.submitBankingRegistration();
  }

  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '').slice(-1);
    this.otpDigits.at(index).setValue(value);

    if (value && index < 5) {
      this.otpInputs.get(index + 1)?.nativeElement.focus();
    }
  }

  onDigitKeydown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace' && !this.otpDigits.at(index).value && index > 0) {
      this.otpInputs.get(index - 1)?.nativeElement.focus();
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = (event.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);

    pasted.split('').forEach((char, index) => {
      if (index < 6) {
        this.otpDigits.at(index).setValue(char);
      }
    });

    const focusIndex = Math.min(pasted.length, 5);
    this.otpInputs.get(focusIndex)?.nativeElement.focus();
  }

  sendEmailOtp(): void {
    if (!this.registrationId) {
      return;
    }

    if (this.bankingUiOnly) {
      this.simulateOtpDelivery('email');
      return;
    }

    this.isResendingOtp = true;
    this.authService.sendBankingEmailOtp(this.registrationId).subscribe({
      next: (res) => {
        this.isResendingOtp = false;
        if (res?.success) {
          this.helper.showSuccess(res.message || 'Verification code sent to your email.');
          return;
        }
        this.helper.showError(res?.message || 'Unable to send email OTP.');
      },
      error: (err) => {
        this.isResendingOtp = false;
        this.helper.showError(err?.error?.message || 'Unable to send email OTP.');
      },
    });
  }

  verifyEmailOtp(): void {
    this.verifyOtp('email');
  }

  sendMobileOtp(): void {
    if (!this.registrationId) {
      return;
    }

    if (this.bankingUiOnly) {
      this.simulateOtpDelivery('mobile');
      return;
    }

    this.isResendingOtp = true;
    this.authService.sendBankingMobileOtp(this.registrationId).subscribe({
      next: (res) => {
        this.isResendingOtp = false;
        if (res?.success) {
          this.helper.showSuccess(res.message || 'Verification code sent to your mobile.');
          return;
        }
        this.helper.showError(res?.message || 'Unable to send mobile OTP.');
      },
      error: (err) => {
        this.isResendingOtp = false;
        this.helper.showError(err?.error?.message || 'Unable to send mobile OTP.');
      },
    });
  }

  verifyMobileOtp(): void {
    this.verifyOtp('mobile');
  }

  onKycFileSelected(event: Event, docType: 'idProof' | 'addressProof' | 'photo'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.kycFiles[docType] = {
        name: file.name,
        data: String(reader.result || ''),
      };
    };
    reader.readAsDataURL(file);
  }

  submitKycDocuments(): void {
    if (!this.registrationId) {
      return;
    }

    const missing = (Object.keys(this.kycFiles) as Array<keyof typeof this.kycFiles>).filter(
      (key) => !this.kycFiles[key]
    );

    if (missing.length > 0) {
      this.helper.showError('Please upload all required KYC documents.');
      return;
    }

    if (this.bankingUiOnly) {
      this.submitKycDocumentsUiOnly();
      return;
    }

    this.isLoading = true;
    this.helper.showSpinner();

    this.authService
      .uploadBankingKyc({
        registration_id: this.registrationId,
        documents: {
          idProof: this.kycFiles.idProof!,
          addressProof: this.kycFiles.addressProof!,
          photo: this.kycFiles.photo!,
        },
      })
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.helper.hideSpinner();

          if (res?.success) {
            this.applyRegistrationState(res.registration as BankingRegistration);
            this.helper.showSuccess(res.message || 'KYC documents uploaded successfully.');
            this.startBranchApprovalFlow();
            return;
          }

          this.helper.showError(res?.message || 'Unable to upload KYC documents.');
        },
        error: (err) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          this.helper.showError(err?.error?.message || 'Unable to upload KYC documents.');
        },
      });
  }

  activateInternetBanking(): void {
    this.currentStep = 7;
    this.helper.showSuccess('Internet banking has been activated for your account.');
  }

  goToLogin(): void {
    this.router.navigate([this.portal.loginRoute]);
  }

  private submitStandardRegistration(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    if (!this.activeTerms) {
      this.helper.showError('Terms and conditions are not available. Please try again later.');
      return;
    }

    const payload = this.buildRegistrationPayload();
    this.isLoading = true;
    this.helper.showSpinner();

    this.authService.submitRegistration(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.helper.hideSpinner();

        if (res?.success === true) {
          this.helper.showSuccess(
            res?.message ||
              'Registration submitted. You will receive an email once your account is approved.'
          );
          this.router.navigate([this.portal.loginRoute]);
          return;
        }

        this.helper.showError(res?.message || 'Registration failed.');
      },
      error: (err) => {
        this.isLoading = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'Registration failed. Please try again.');
      },
    });
  }

  private submitBankingRegistration(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    if (!this.activeTerms) {
      this.helper.showError('Terms and conditions are not available. Please try again later.');
      return;
    }

    if (this.bankingUiOnly) {
      this.submitBankingRegistrationUiOnly();
      return;
    }

    const payload = this.buildRegistrationPayload();
    this.isLoading = true;
    this.helper.showSpinner();

    this.authService.submitRegistration(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.helper.hideSpinner();

        if (res?.success === true) {
          this.applyRegistrationState(res.registration as BankingRegistration);

          if (res.resumed) {
            this.helper.showSuccess(res.message || 'Resuming your banking registration.');
            this.prepareBankingStep();
            return;
          }

          this.helper.showSuccess(res.message || 'Registration saved. Please verify your email.');
          this.currentStep = 2;
          this.resetOtpForm();
          this.sendEmailOtp();
          return;
        }

        this.helper.showError(res?.message || 'Registration failed.');
      },
      error: (err) => {
        this.isLoading = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'Registration failed. Please try again.');
      },
    });
  }

  private verifyOtp(channel: 'email' | 'mobile'): void {
    this.otpSubmitted = true;

    if (this.otpForm.invalid || !this.registrationId) {
      this.otpForm.markAllAsTouched();
      this.helper.showError('Please enter the complete 6-digit OTP.');
      return;
    }

    if (this.bankingUiOnly) {
      this.verifyOtpUiOnly(channel);
      return;
    }

    const otp = this.getOtpValue();
    const request$ =
      channel === 'email'
        ? this.authService.verifyBankingEmailOtp(this.registrationId, otp)
        : this.authService.verifyBankingMobileOtp(this.registrationId, otp);

    this.isLoading = true;
    this.helper.showSpinner();

    request$.subscribe({
      next: (res) => {
        this.isLoading = false;
        this.helper.hideSpinner();

        if (res?.success) {
          this.applyRegistrationState(res.registration as BankingRegistration);
          this.helper.showSuccess(res.message || 'OTP verified successfully.');

          if (channel === 'email') {
            this.currentStep = 3;
            this.resetOtpForm();
            this.sendMobileOtp();
          } else {
            this.currentStep = 4;
          }
          return;
        }

        this.helper.showError(res?.message || 'Invalid OTP.');
      },
      error: (err) => {
        this.isLoading = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'OTP verification failed.');
      },
    });
  }

  private startBranchApprovalFlow(): void {
    if (!this.registrationId) {
      return;
    }

    this.currentStep = 5;
    this.isProcessingBranch = true;

    if (this.bankingUiOnly) {
      setTimeout(() => {
        this.isProcessingBranch = false;
        this.accountNumber = this.generateDemoAccountNumber();
        this.currentStep = 6;
        this.helper.showSuccess('Branch approved. Your account number has been generated.');
      }, 2400);
      return;
    }

    setTimeout(() => {
      this.authService.finalizeBankingOnboarding(this.registrationId!).subscribe({
        next: (res) => {
          this.isProcessingBranch = false;

          if (res?.success) {
            this.applyRegistrationState(res.registration as BankingRegistration);
            this.currentStep = 6;
            return;
          }

          this.helper.showError(res?.message || 'Branch approval failed.');
        },
        error: (err) => {
          this.isProcessingBranch = false;
          this.helper.showError(err?.error?.message || 'Branch approval failed.');
        },
      });
    }, 2200);
  }

  private submitBankingRegistrationUiOnly(): void {
    const formValue = this.signupForm.value;

    this.isLoading = true;
    this.helper.showSpinner();

    setTimeout(() => {
      this.registrationId = Date.now();
      this.registeredEmail = String(formValue.email || '').trim();
      this.registeredMobile = String(formValue.mobile || '').trim();
      this.branchCode = String(formValue.branchCode || '').trim();

      this.isLoading = false;
      this.helper.hideSpinner();
      this.helper.showSuccess('Registration saved. Please verify your email.');
      this.currentStep = 2;
      this.resetOtpForm();
      this.simulateOtpDelivery('email');
    }, 900);
  }

  private verifyOtpUiOnly(channel: 'email' | 'mobile'): void {
    const otp = this.getOtpValue();

    if (otp !== BANKING_DEMO_OTP) {
      this.helper.showError('Invalid OTP. Use 123456 for this demo.');
      return;
    }

    this.isLoading = true;
    this.helper.showSpinner();

    setTimeout(() => {
      this.isLoading = false;
      this.helper.hideSpinner();

      if (channel === 'email') {
        this.helper.showSuccess('Email verified successfully.');
        this.currentStep = 3;
        this.resetOtpForm();
        this.simulateOtpDelivery('mobile');
        return;
      }

      this.helper.showSuccess('Mobile number verified successfully.');
      this.currentStep = 4;
    }, 700);
  }

  private submitKycDocumentsUiOnly(): void {
    this.isLoading = true;
    this.helper.showSpinner();

    setTimeout(() => {
      this.isLoading = false;
      this.helper.hideSpinner();
      this.helper.showSuccess('KYC documents uploaded successfully.');
      this.startBranchApprovalFlow();
    }, 1000);
  }

  private simulateOtpDelivery(channel: 'email' | 'mobile'): void {
    this.isResendingOtp = true;

    setTimeout(() => {
      this.isResendingOtp = false;
      const destination = channel === 'email' ? this.registeredEmail : this.registeredMobile;
      this.helper.showSuccess(`Demo OTP sent to ${destination}. Use ${BANKING_DEMO_OTP}.`);
    }, 500);
  }

  private generateDemoAccountNumber(): string {
    const suffix = String(this.registrationId || Date.now()).slice(-10).padStart(10, '0');
    return `50100${suffix}`;
  }

  private buildRegistrationPayload() {
    const formValue = this.signupForm.value;
    const metadata: Record<string, string> = {};

    this.fields.forEach((field) => {
      if (
        !['fullName', 'email', 'mobile', 'password', 'confirmPassword'].includes(field.key) &&
        formValue[field.key]
      ) {
        metadata[field.key] = String(formValue[field.key]).trim();
      }
    });

    return {
      first_name: formValue.fullName,
      last_name: null,
      email: formValue.email,
      mobile: formValue.mobile,
      password: formValue.password,
      terms_version_id: this.activeTerms!.id,
      portal_code: this.portal.id,
      tenant_slug: this.portal.tenantSlug,
      metadata,
    };
  }

  private applyRegistrationState(registration: BankingRegistration): void {
    this.registrationId = registration.id;
    this.registeredEmail = registration.email;
    this.registeredMobile = registration.mobile || '';
    this.branchCode = registration.metadata?.['branchCode'] || '';
    this.accountNumber = registration.account_number || '';

    const completedStep = getBankingStepNumber(registration.onboarding_step);

    if (registration.onboarding_step === 'INTERNET_BANKING_ACTIVE') {
      this.currentStep = 7;
      return;
    }

    if (registration.onboarding_step === 'ACCOUNT_GENERATED') {
      this.currentStep = 6;
      return;
    }

    this.currentStep = Math.min(completedStep + 1, 7);
  }

  private resetOtpForm(): void {
    this.otpDigits.controls.forEach((control) => control.setValue(''));
    this.otpSubmitted = false;
  }

  private getOtpValue(): string {
    return this.otpDigits.controls.map((control) => control.value).join('');
  }

  private prepareBankingStep(): void {
    if (this.currentStep === 2) {
      this.resetOtpForm();
      this.sendEmailOtp();
      return;
    }

    if (this.currentStep === 3) {
      this.resetOtpForm();
      this.sendMobileOtp();
      return;
    }

    if (this.currentStep === 5) {
      this.startBranchApprovalFlow();
    }
  }

  private buildForm(): void {
    const controls: Record<string, any> = {
      confirmPassword: ['', Validators.required],
      agreeTerms: [false, Validators.requiredTrue],
    };

    this.fields.forEach((field) => {
      const validators = [];
      if (field.required) {
        validators.push(Validators.required);
      }
      if (field.type === 'email') {
        validators.push(Validators.email);
      }
      if (field.pattern) {
        validators.push(Validators.pattern(field.pattern));
      }
      if (field.key === 'password') {
        validators.push(Validators.minLength(6));
      }

      controls[field.key] = ['', validators];
    });

    this.signupForm = this.fb.group(controls, {
      validators: this.passwordMatchValidator,
    });
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }
}
