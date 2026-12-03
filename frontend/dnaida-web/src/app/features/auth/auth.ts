import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DnaidaStoreService } from '../../core/services/dnaida-store.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './auth.html',
  styleUrl: './auth.scss'
})
export class Auth {
  private router = inject(Router);
  private store = inject(DnaidaStoreService);

  usuario = signal('naida');
  contrasena = signal('••••••••');
  errorMensaje = signal('');

  readonly beneficios = [
    { numero: '01', titulo: 'Vende con confianza', detalle: 'El precio correcto para cada cantidad.' },
    { numero: '02', titulo: 'Todo en orden', detalle: 'Tu caja y tus prendas, siempre al día.' },
    { numero: '03', titulo: 'Cambios sin complicaciones', detalle: 'Cada movimiento vinculado a su boleta.' }
  ];

  ingresar(): void {
    const user = this.usuario().trim();
    if (!user || !this.contrasena().trim()) {
      this.errorMensaje.set('Ingresa tu usuario y contraseña para continuar.');
      return;
    }
    this.errorMensaje.set('');
    const nombreFormateado = user.charAt(0).toUpperCase() + user.slice(1);
    this.store.usuarioActual.set(nombreFormateado);
    this.router.navigate(['/dashboard']);
  }
}
