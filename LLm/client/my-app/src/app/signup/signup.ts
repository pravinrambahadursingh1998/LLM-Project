import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, TermsVersion } from '../auth-service';
import { Helper } from '../helper';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.html',
  styleUrls: ['./signup.css', '../auth/auth-shared.css'],
})
export class Signup implements OnInit {
  signupForm: FormGroup;
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;
  showTermsModal = false;
  activeTerms: TermsVersion | null = null;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private helper: Helper
  ) {
    this.signupForm = this.fb.group(
      {
        fullName: ['', [Validators.required, Validators.minLength(2)]],
        email: ['', [Validators.required, Validators.email]],
        username: ['', [Validators.required, Validators.minLength(3)]],
        contactNumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
        gender: ['', Validators.required],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
        agreeTerms: [false, Validators.requiredTrue],
      },
      { validators: this.passwordMatchValidator }
    );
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

  getError(field: string): string {
    const control = this.signupForm.get(field);
    if (!control || !control.touched || control.valid) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }
    if (control.hasError('minlength')) {
      const min = control.getError('minlength').requiredLength;
      return `Must be at least ${min} characters.`;
    }
    if (control.hasError('pattern')) {
      return 'Enter a valid 10-digit contact number.';
    }
    if (
      field === 'confirmPassword' &&
      !control.hasError('required') &&
      this.signupForm.hasError('passwordMismatch')
    ) {
      return 'Passwords do not match.';
    }
    if (field === 'agreeTerms' && control.hasError('required')) {
      return 'You must agree to the terms and conditions.';
    }

    return 'Invalid value.';
  }

  private passwordMatchValidator(
    group: AbstractControl
  ): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  ngOnInit(): void {
    this.authService.getActiveTerms().subscribe({
      next: (res) => {
        if (res.success) {
          this.activeTerms = res.terms;
        }
      },
      error: () => {
        this.helper.showError('Unable to load terms and conditions.');
      },
    });
  }

  openTermsModal(): void {
    if (this.activeTerms) {
      this.showTermsModal = true;
    }
  }

  closeTermsModal(): void {
    this.showTermsModal = false;
  }

  onSubmit(data: any): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    if (!this.activeTerms) {
      this.helper.showError('Terms and conditions are not available. Please try again later.');
      return;
    }

    // const { first_name, last_name } = this.splitName(data.fullName);
     const obj = {
      first_name: data.fullName,
      last_name: null,
      email: data.email,
      mobile: data.contactNumber,
      gender: data.gender,
      password: data.password,
      terms_version_id: this.activeTerms.id,
     };

    this.isLoading = true;
    this.helper.showSpinner();

    this.authService
      .submitRegistration(obj)
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          if (res?.success === true) {
            this.helper.showSuccess(res?.message || 'Registration request submitted successfully please wait for approval You Will Get An Email When Your Account Is Approved');
            // setTimeout(() => this.router.navigate(['/login']), 1500);
            this.signupForm.reset();
            this.showTermsModal = false;
            this.activeTerms = null;
            this.router.navigate(['/login']);
            return;
          }else{
            this.helper.showError(res?.message || 'Registration failed.');
          }
          
        },
        error: (err) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          this.helper.showError(
            err?.error?.message || 'Registration failed. Please try again.'
          );
        },
      });
  }

  private splitName(fullName: string): {
    first_name: string;
    last_name: string | null;
  } {
    const parts = fullName.trim().split(/\s+/);
    const first_name = parts[0];
    const last_name = parts.length > 1 ? parts.slice(1).join(' ') : null;
    return { first_name, last_name };
  }
}
