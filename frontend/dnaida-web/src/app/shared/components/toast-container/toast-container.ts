import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    @if (toast.toasts().length) {
      <div class="toast-stack" role="status" aria-live="polite">
        @for (item of toast.toasts(); track item.id) {
          <div class="toast-item" [class]="'toast-item toast-' + item.tipo">
            <span class="toast-text">{{ item.texto }}</span>
            <button
              type="button"
              class="toast-close"
              aria-label="Cerrar notificación"
              (click)="toast.cerrar(item.id)">
              ×
            </button>
          </div>
        }
      </div>
    }
  `,
  styles: [
    `
      .toast-stack {
        position: fixed;
        right: 20px;
        bottom: 20px;
        z-index: 9999;
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-width: 380px;
      }

      .toast-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 12px 16px;
        border-radius: 12px;
        background: #1f2937;
        color: #ffffff;
        font-size: 0.9rem;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.18);
        border-left: 4px solid #60a5fa;
      }

      .toast-success {
        border-left-color: #22c55e;
      }

      .toast-error {
        border-left-color: #ef4444;
      }

      .toast-warning {
        border-left-color: #f59e0b;
      }

      .toast-close {
        background: transparent;
        border: none;
        color: inherit;
        font-size: 1.2rem;
        line-height: 1;
        cursor: pointer;
        opacity: 0.8;
      }

      .toast-close:hover {
        opacity: 1;
      }
    `
  ]
})
export class ToastContainer {
  readonly toast = inject(ToastService);
}
