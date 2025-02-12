import { Component, OnInit } from '@angular/core';
import * as bootstrap from 'bootstrap';

@Component({
  selector: 'app-toast',
  templateUrl: './toast.component.html',
  styleUrl: './toast.component.css'
})
export class ToastComponent implements OnInit {
  private toast!: bootstrap.Toast;
  message: string = '';
  toastType: string = 'bg-success';
  toastIcon: string = 'bi-check-circle-fill';

  ngOnInit(): void {
    const toastElement = document.querySelector('.toast');
    if (toastElement) {
      this.toast = new bootstrap.Toast(toastElement, {
        animation: true,
        autohide: true,
        delay: 3000
      });
    }
  }

  show(message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success'): void {
    this.message = message;

    switch (type) {
      case 'success':
        this.toastType = 'bg-success';
        this.toastIcon = 'bi-check-circle-fill';
        break;
      case 'error':
        this.toastType = 'bg-danger';
        this.toastIcon = 'bi-x-circle-fill';
        break;
      case 'warning':
        this.toastType = 'bg-warning';
        this.toastIcon = 'bi-exclamation-triangle-fill';
        break;
      case 'info':
        this.toastType = 'bg-info';
        this.toastIcon = 'bi-info-circle-fill';
        break;
    }

    if (this.toast) {
      this.toast.show();
    }
  }
}
