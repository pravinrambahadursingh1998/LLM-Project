import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Helper, ToastMessage } from '../helper';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toast.html',
  styleUrl: './toast.css',
})
export class Toast implements OnInit, OnDestroy {
  toasts: (ToastMessage & { id: number })[] = [];
  private subscription?: Subscription;
  private nextId = 0;

  constructor(private helper: Helper) {}

  ngOnInit(): void {
    this.subscription = this.helper.toast$.subscribe((toast) => {
      const id = ++this.nextId;
      this.toasts = [...this.toasts, { ...toast, id }];

      setTimeout(() => this.removeToast(id), 3500);
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  removeToast(id: number): void {
    this.toasts = this.toasts.filter((toast) => toast.id !== id);
  }
}
