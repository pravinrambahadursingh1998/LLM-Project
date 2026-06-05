import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth-service';
import { Helper } from '../helper';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css', '../auth/auth-shared.css'],
})
export class Login {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private helper: Helper
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false],
    });
  }

  onSubmit(data: any): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.helper.showSpinner();

    const email = (data.username || '').trim().toLowerCase();

    this.authService
      .login({
        email,
        password: data.password,
        tenant_slug: 'default',
      })
      .subscribe({
        next: (response) => {
          this.isLoading = false;
          this.helper.hideSpinner();

          if (!response.success) {
            this.errorMessage = response.message || 'Login failed';
            return;
          }

          this.helper.showSuccess('Login successful');
          this.router.navigateByUrl(response.user.redirect_path);
        },
        error: (error) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          this.errorMessage =
            error?.error?.message || 'Invalid email or password. Please try again.';
        },
      });
  }
}
