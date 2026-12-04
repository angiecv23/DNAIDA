import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'warning' | 'info';

export interface ToastMensaje {
  id: number;
  tipo: ToastTipo;
  texto: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private seq = 0;
  readonly toasts = signal<ToastMensaje[]>([]);

  mostrar(texto: string, tipo: ToastTipo = 'info', duracionMs = 4500): void {
    const id = ++this.seq;
    this.toasts.update(list => [...list, { id, tipo, texto }]);
    if (duracionMs > 0) {
      setTimeout(() => this.cerrar(id), duracionMs);
    }
  }

  exito(texto: string): void {
    this.mostrar(texto, 'success');
  }

  error(texto: string): void {
    this.mostrar(texto, 'error', 6000);
  }

  aviso(texto: string): void {
    this.mostrar(texto, 'warning');
  }

  info(texto: string): void {
    this.mostrar(texto, 'info');
  }

  cerrar(id: number): void {
    this.toasts.update(list => list.filter(t => t.id !== id));
  }
}
