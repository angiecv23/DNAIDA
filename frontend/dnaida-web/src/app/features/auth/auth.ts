import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { AuthService } from '../../core/services/auth.service';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink, LucideEye, LucideEyeOff],
  templateUrl: './auth.html',
  styleUrl: './auth.scss'
})
export class Auth {
  private router = inject(Router);
  private auth = inject(AuthService);
  private store = inject(DnaidaStoreService);

  usuario = signal('');
  contrasena = signal('');
  mostrarContrasena = signal(false);
  cargando = signal(false);
  errorMensaje = signal('');

  readonly beneficios = [
    { numero: '01', titulo: 'Vende con confianza', detalle: 'El precio correcto para cada cantidad.' },
    { numero: '02', titulo: 'Todo en orden', detalle: 'Tu caja y tus prendas, siempre al día.' },
    { numero: '03', titulo: 'Cambios sin complicaciones', detalle: 'Cada movimiento vinculado a su boleta.' }
  ];

  ingresar(): void {
    const user = this.usuario().trim();
    const pass = this.contrasena().trim();
    if (!user || !pass) {
      this.errorMensaje.set('Ingresa tu usuario y contraseña para continuar.');
      return;
    }

    this.errorMensaje.set('');
    this.cargando.set(true);

    this.auth.login(user, pass).subscribe({
      next: () => {
        this.cargando.set(false);
        this.store.sincronizarSesionDesdeAuth();
        this.store.cargarDesdeApi();
        this.router.navigate(['/dashboard']);
      },
      error: err => {
        this.cargando.set(false);
        if (err?.status === 0) {
          this.errorMensaje.set('No se pudo conectar con el servidor API. Verifica que el backend esté encendido.');
        } else {
          this.errorMensaje.set(err?.error?.detail || 'Usuario o contraseña incorrectos.');
        }
      }
    });
  }
}
