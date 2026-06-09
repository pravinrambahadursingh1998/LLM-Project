import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../auth-service';
import { Helper } from '../../helper';
import { AuthPortalConfig, PortalField, getAuthPortal } from './auth-portal.config';

@Component({
  selector: 'app-portal-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './portal-login.html',
  styleUrls: ['./portal-login.css', '../auth-shared.css'],
})
export class PortalLogin implements OnInit {
  portal!: AuthPortalConfig;
  loginForm!: FormGroup;
  fields: PortalField[] = [];
  isLoading = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private fb: FormBuilder,
    private authService: AuthService,
    private helper: Helper
  ) {}

  ngOnInit(): void {
    const portalId = this.route.snapshot.data['portalId'] as string;
    const portal = getAuthPortal(portalId);

    if (!portal) {
      this.router.navigate(['/auth']);
      return;
    }

    this.portal = portal;
    this.fields = portal.loginFields;
    this.buildForm();
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.helper.showSpinner();

    const formValue = this.loginForm.value;
    const email = (formValue.email || '').trim().toLowerCase();
    const portalMetadata: Record<string, string> = {};

    this.fields.forEach((field) => {
      if (field.key !== 'email' && field.key !== 'password' && formValue[field.key]) {
        portalMetadata[field.key] = String(formValue[field.key]).trim();
      }
    });

    this.authService
      .login({
        email,
        password: formValue.password,
        tenant_slug: this.portal.tenantSlug,
        portal_code: this.portal.id,
        portal_metadata: portalMetadata,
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
          const redirect =
            response.user.redirect_path || this.portal.successRedirect;
          this.router.navigateByUrl(redirect);
        },
        error: (error) => {
          this.isLoading = false;
          this.helper.hideSpinner();
          this.errorMessage =
            error?.error?.message || 'Invalid credentials. Please try again.';
        },
      });
  }

  private buildForm(): void {
    const controls: Record<string, any> = {
      rememberMe: [false],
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

    this.loginForm = this.fb.group(controls);
  }
}
