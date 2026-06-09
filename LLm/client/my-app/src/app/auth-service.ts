import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

const API_BASE_URL = 'http://localhost:8000';
const AUTH_TOKEN_KEY = 'auth_token';
const AUTH_USER_KEY = 'auth_user';
const TENANT_KEY = 'tenant_context';

export interface TermsVersion {
  id: number;
  version: string;
  content: string;
  is_active: boolean;
  created_at: string;
}

export interface RegistrationPayload {
  first_name: string;
  last_name?: string | null;
  email: string;
  mobile?: string | null;
  gender?: string | null;
  password: string;
  terms_version_id: number;
}

export interface ResetPasswordPayload {
  email: string;
  resetToken: string;
  password: string;
}

export interface AuthTenant {
  id: number;
  name: string;
  slug: string;
}

export interface AuthUser {
  id: number;
  first_name: string;
  last_name?: string | null;
  email: string;
  role_id: number;
  role_name: string;
  tenant_id: number | null;
  tenant: AuthTenant | null;
  redirect_path: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  tenant_slug?: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: AuthUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private http: HttpClient) {}

  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${API_BASE_URL}/api/auth/login`, {
        email: payload.email,
        password: payload.password,
        tenant_slug: payload.tenant_slug || 'default',
      })
      .pipe(
        tap((response) => {
          if (response.success) {
            this.setSession(response.token, response.user);
          }
        })
      );
  }

  logout(): void {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    localStorage.removeItem(TENANT_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  }

  getCurrentUser(): AuthUser | null {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AuthUser;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getAuthHeaders(): Record<string, string> {
    const headers: Record<string, string> = {};
    const token = this.getToken();
    const user = this.getCurrentUser();

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (user?.tenant?.slug) {
      headers['X-Tenant-Slug'] = user.tenant.slug;
    }

    return headers;
  }

  getActiveTerms(): Observable<{ success: boolean; terms: TermsVersion }> {
    return this.http.get<{ success: boolean; terms: TermsVersion }>(
      `${API_BASE_URL}/api/terms/active`
    );
  }

  modules(): Observable<any>{
     return this.http.get(`${API_BASE_URL}/api/registration/modules`);
   
  }

  submitRegistration(payload: RegistrationPayload): Observable<any> {
    return this.http.post(
      `${API_BASE_URL}/api/registration/add_registration`,
      payload
    );
  }

  sendForgotPasswordOtp(email: string): Observable<any> {
    return this.http.post(`${API_BASE_URL}/api/forgot-password/send-otp`, { email });
  }

  verifyForgotPasswordOtp(email: string, otp: string): Observable<any> {
    return this.http.post(`${API_BASE_URL}/api/forgot-password/verify-otp`, { email, otp });
  }

  resetPassword(payload: ResetPasswordPayload): Observable<any> {
    return this.http.post(`${API_BASE_URL}/api/forgot-password/reset-password`, payload);
  }

  private setSession(token: string, user: AuthUser): void {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));

    if (user.tenant) {
      localStorage.setItem(TENANT_KEY, JSON.stringify(user.tenant));
    } else {
      localStorage.removeItem(TENANT_KEY);
    }
  }
}
