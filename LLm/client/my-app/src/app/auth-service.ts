import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const API_BASE_URL = 'http://localhost:8000';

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

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private http: HttpClient) {}

  getActiveTerms(): Observable<{ success: boolean; terms: TermsVersion }> {
    return this.http.get<{ success: boolean; terms: TermsVersion }>(
      `${API_BASE_URL}/api/terms/active`
    );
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
}
