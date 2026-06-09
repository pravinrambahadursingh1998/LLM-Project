import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth-service';
import { Helper } from '../helper';
import { AuthPortalConfig, getAuthPortal } from '../auth/portals/auth-portal.config';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css', '../auth/auth-shared.css', '../auth/portals/portal-login.css'],
})
export class ForgotPassword {
  emailForm: FormGroup;
  isLoading = false;
  portal: AuthPortalConfig | null = null;
  loginRoute = '/auth';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private helper: Helper
  ) {
    this.emailForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
    });

    const portalId = this.route.snapshot.data['portalId'] as string | undefined;
    if (portalId) {
      this.portal = getAuthPortal(portalId) || null;
      if (this.portal) {
        this.loginRoute = this.portal.loginRoute;
      }
    }
  }

  isInvalid(field: string): boolean {
    const control = this.emailForm.get(field);
    return !!(control && control.touched && control.invalid);
  }

  getError(field: string): string {
    const control = this.emailForm.get(field);
    if (!control || !control.touched || control.valid) {
      return '';
    }

    if (control.hasError('required')) {
      return 'Email is required.';
    }
    if (control.hasError('email')) {
      return 'Enter a valid email address.';
    }

    return 'Invalid value.';
  }

  onSubmit(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      this.helper.showError('Please enter a valid email address.');
      return;
    }

    const email = this.emailForm.get('email')?.value;
    this.isLoading = true;
    this.helper.showSpinner();

    this.authService.sendForgotPasswordOtp(email).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.helper.hideSpinner();

        if (res?.success) {
          this.helper.showSuccess(res?.message || 'OTP sent to your email.');
          this.router.navigate(['/verify-otp'], { state: { email } });
          return;
        }

        this.helper.showError(res?.message || 'Unable to send OTP.');
      },
      error: (err) => {
        this.isLoading = false;
        this.helper.hideSpinner();
        this.helper.showError(err?.error?.message || 'Unable to send OTP. Please try again.');
      },
    });
  }
}
