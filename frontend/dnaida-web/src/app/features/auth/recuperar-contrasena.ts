import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recuperar-contrasena',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="recovery-shell">
      <div class="dna-card recovery-card">
        <p class="dna-overline">ACCESO / RECUPERAR CONTRASEÑA</p>
        <h1>¿Olvidaste tu contraseña?</h1>
        <p class="dna-muted">
          Ingresa tu usuario o correo registrado para enviar una solicitud de restablecimiento a la administradora de tienda.
        </p>

        @if (!enviado()) {
          <form class="recovery-form" (ngSubmit)="enviarSolicitud()">
            <div class="dna-field">
              <label for="rec-user">Usuario o correo</label>
              <input
                id="rec-user"
                name="usuario"
                type="text"
                [ngModel]="identificador()"
                (ngModelChange)="identificador.set($event)"
                placeholder="Ej. naida o correo@dnaida.pe"
                required
              />
            </div>

            <div class="dna-field">
              <label for="rec-nota">Nota para administración (opcional)</label>
              <input
                id="rec-nota"
                name="nota"
                type="text"
                [ngModel]="nota()"
                (ngModelChange)="nota.set($event)"
                placeholder="Ej. Turno mañana en tienda Gamarra"
              />
            </div>

            @if (error()) {
              <div class="dna-feedback dna-feedback-error">{{ error() }}</div>
            }

            <button type="submit" class="dna-btn dna-btn-primary dna-btn-full">
              Solicitar restablecimiento
            </button>
          </form>
        } @else {
          <div class="dna-feedback">
            Solicitud registrada para <strong>{{ identificador() }}</strong>. Acércate o comunícate con la administradora para recibir tu nueva clave temporal.
          </div>
        }

        <a routerLink="/login" class="dna-btn dna-btn-secondary dna-btn-full">
          ← Volver a iniciar sesión
        </a>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; width: 100%; height: 100vh; overflow-y: auto; background: var(--color-background); }
    .recovery-shell { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .recovery-card { width: 100%; max-width: 460px; }
    .recovery-form { display: flex; flex-direction: column; gap: 16px; }
  `]
})
export class RecuperarContrasena {
  identificador = signal('');
  nota = signal('');
  error = signal('');
  enviado = signal(false);

  enviarSolicitud(): void {
    if (!this.identificador().trim()) {
      this.error.set('Ingresa tu usuario o correo para continuar.');
      return;
    }
    this.error.set('');
    this.enviado.set(true);
  }
}
