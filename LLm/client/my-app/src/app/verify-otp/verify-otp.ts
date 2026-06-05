import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, QueryList, ViewChildren } from '@angular/core';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth-service';
import { Helper } from '../helper';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './verify-otp.html',
  styleUrls: ['./verify-otp.css', '../auth/auth-shared.css'],
})
export class VerifyOtp implements OnInit {
  @ViewChildren('otpInput') otpInputs!: QueryList<ElementRef<HTMLInputElement>>;

  otpForm: FormGroup;
  email = '';
  isLoading = false;
  isResending = false;
  otpSubmitted = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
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
    const state = history.state as { email?: string };
    this.email = state?.email || '';

    if (!this.email) {
      this.helper.showError('Email not found. Please start from forgot password.');
      this.router.navigate(['/forgot-password']);
    }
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

  private getOtpValue(): string {
    return this.otpDigits.controls.map((control) => control.value).join('');
  }

  onSubmit(): void {
    this.otpSubmitted = true;

    if (this.otpForm.invalid) {
      this.otpForm.markAllAsTouched();
      this.helper.showError('Please enter the complete 6-digit OTP.');
      return;
    }

    const otp = this.getOtpValue();
    this.isLoading = true;
    this.helper.showSpinner();

    this.authService.verifyForgotPasswordOtp(this.email, otp).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.helper.hideSpinner();

        if (res?.success) {
          this.helper.showSuccess(res?.message || 'OTP verified successfully.');
          this.router.navigate(['/reset-password'], {
            state: { email: this.email, resetToken: res.resetToken },
          });
          return;
        }

        this.helper.showError(res?.message || 'Invalid OTP.');
      },
      error: (err) => {
        this.isLoading = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'OTP verification failed. Please try again.');
      },
    });
  }

  resendOtp(): void {
    this.isResending = true;
    this.helper.showSpinner();

    this.authService.sendForgotPasswordOtp(this.email).subscribe({
      next: (res) => {
        this.isResending = false;
        this.helper.hideSpinner();

        if (res?.success) {
          this.helper.showSuccess(res?.message || 'OTP resent to your email.');
          this.otpDigits.controls.forEach((control) => control.setValue(''));
          this.otpSubmitted = false;
          this.otpInputs.first?.nativeElement.focus();
          return;
        }

        this.helper.showError(res?.message || 'Unable to resend OTP.');
      },
      error: (err) => {
        this.isResending = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'Unable to resend OTP. Please try again.');
      },
    });
  }
}
