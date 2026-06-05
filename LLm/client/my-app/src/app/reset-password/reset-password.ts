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
import { AuthService } from '../auth-service';
import { Helper } from '../helper';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.html',
  styleUrls: ['./reset-password.css', '../auth/auth-shared.css'],
})
export class ResetPassword implements OnInit {
  passwordForm: FormGroup;
  email = '';
  resetToken = '';
  isLoading = false;
  showPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private helper: Helper
  ) {
    this.passwordForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngOnInit(): void {
    const state = history.state as { email?: string; resetToken?: string };
    this.email = state?.email || '';
    this.resetToken = state?.resetToken || '';

    if (!this.email || !this.resetToken) {
      this.helper.showError('Session expired. Please start the forgot password flow again.');
      this.router.navigate(['/forgot-password']);
    }
  }

  isInvalid(field: string): boolean {
    const control = this.passwordForm.get(field);
    if (!control || !control.touched) {
      return false;
    }

    if (field === 'confirmPassword' && this.passwordForm.hasError('passwordMismatch')) {
      return true;
    }

    return control.invalid;
  }

  getError(field: string): string {
    const control = this.passwordForm.get(field);
    if (!control || !control.touched || control.valid) {
      return '';
    }

    if (control.hasError('required')) {
      return 'This field is required.';
    }
    if (control.hasError('minlength')) {
      const min = control.getError('minlength').requiredLength;
      return `Must be at least ${min} characters.`;
    }
    if (
      field === 'confirmPassword' &&
      !control.hasError('required') &&
      this.passwordForm.hasError('passwordMismatch')
    ) {
      return 'Passwords do not match.';
    }

    return 'Invalid value.';
  }

  private passwordMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;

    if (!confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  onSubmit(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      this.helper.showError('Please fix the errors in the form.');
      return;
    }

    const password = this.passwordForm.get('password')?.value;
    this.isLoading = true;
    this.helper.showSpinner();

    this.authService
      .resetPassword({
        email: this.email,
        resetToken: this.resetToken,
        password,
      })
      .subscribe({
        next: (res) => {
          this.isLoading = false;
          this.helper.hideSpinner();

          if (res?.success) {
            this.helper.showSuccess(res?.message || 'Password reset successfully.');
            this.router.navigate(['/login']);
            return;
          }

          this.helper.showError(res?.message || 'Unable to reset password.');
        },
        error: (err) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          this.helper.showError(
            err?.error?.message || 'Unable to reset password. Please try again.'
          );
        },
      });
  }
}
