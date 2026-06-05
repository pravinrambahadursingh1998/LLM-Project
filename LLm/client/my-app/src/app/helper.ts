import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  message: string;
  type: ToastType;
}

@Injectable({ providedIn: 'root' })
export class Helper {
  private readonly toastSubject = new Subject<ToastMessage>();
  readonly toast$ = this.toastSubject.asObservable();

  private spinnerRequests = 0;
  private readonly spinnerSubject = new BehaviorSubject<boolean>(false);
  readonly spinner$ = this.spinnerSubject.asObservable();

  showSuccess(message: string): void {
    this.showToast(message, 'success');
  }

  showError(message: string): void {
    this.showToast(message, 'error');
  }

  showInfo(message: string): void {
    this.showToast(message, 'info');
  }

  showWarning(message: string): void {
    this.showToast(message, 'warning');
  }

  showSpinner(): void {
    this.spinnerRequests++;
    this.spinnerSubject.next(true);
  }

  hideSpinner(): void {
    this.spinnerRequests = Math.max(0, this.spinnerRequests - 1);
    if (this.spinnerRequests === 0) {
      this.spinnerSubject.next(false);
    }
  }

  private showToast(message: string, type: ToastType): void {
    this.toastSubject.next({ message, type });
  }
}
