import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { PageHeader } from '../../shared/components/page-header/page-header';
import { Badge } from '../../shared/components/badge/badge';
import { environment } from '../../../environments/environment';

interface UsuarioApi {
  id_usuario: number;
  rol: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono?: string | null;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [FormsModule, PageHeader, Badge],
  template: `
    <div class="dna-page">
      <div>
        <p class="dna-overline">EQUIPO / USUARIOS</p>
        <app-page-header
          title="Equipo de D'Naida"
          description="Personal autorizado para ventas, caja y coordinación con talleres."
          [showDivider]="false">
          <button type="button" class="dna-btn dna-btn-primary" (click)="mostrarForm.set(!mostrarForm())">
            {{ mostrarForm() ? 'Cancelar' : '+ Nuevo integrante' }}
          </button>
        </app-page-header>
      </div>

      @if (mensajeError()) {
        <div class="dna-feedback dna-feedback-error">{{ mensajeError() }}</div>
      }
      @if (mensajeOk()) {
        <div class="dna-feedback">{{ mensajeOk() }}</div>
      }

      @if (mostrarForm()) {
        <form class="dna-card" (ngSubmit)="crearUsuario()">
          <h2>Registrar integrante</h2>
          <div class="dna-form-row">
            <div class="dna-field">
              <label for="u-nombre">Nombre</label>
              <input id="u-nombre" name="nombre" type="text" [ngModel]="nombre()" (ngModelChange)="nombre.set($event)" required />
            </div>
            <div class="dna-field">
              <label for="u-apellido">Apellido</label>
              <input id="u-apellido" name="apellido" type="text" [ngModel]="apellido()" (ngModelChange)="apellido.set($event)" required />
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="u-correo">Correo</label>
              <input id="u-correo" name="correo" type="email" [ngModel]="correo()" (ngModelChange)="correo.set($event)" required />
            </div>
            <div class="dna-field">
              <label for="u-telefono">Teléfono</label>
              <input id="u-telefono" name="telefono" type="text" [ngModel]="telefono()" (ngModelChange)="telefono.set($event)" />
            </div>
          </div>

          <div class="dna-form-row">
            <div class="dna-field">
              <label for="u-rol">Rol</label>
              <select id="u-rol" name="rol" [ngModel]="rol()" (ngModelChange)="rol.set($event)">
                <option value="Administradora">Administradora</option>
                <option value="Coordinadora de taller">Coordinadora de taller</option>
                <option value="Vendedora">Vendedora</option>
              </select>
            </div>
            <div class="dna-field">
              <label for="u-pass">Contraseña inicial</label>
              <input id="u-pass" name="password" type="password" [ngModel]="password()" (ngModelChange)="password.set($event)" minlength="6" required />
            </div>
          </div>

          <button type="submit" class="dna-btn dna-btn-primary" [disabled]="guardando()">
            {{ guardando() ? 'Guardando...' : 'Guardar usuario' }}
          </button>
        </form>
      }

      <article class="dna-card">
        <div class="dna-table-wrap">
          <table>
            <thead>
              <tr>
                <th>NOMBRE</th>
                <th>CORREO</th>
                <th>TELÉFONO</th>
                <th>ROL</th>
                <th>ESTADO</th>
              </tr>
            </thead>
            <tbody>
              @for (u of equipo(); track u.id_usuario) {
                <tr>
                  <td><strong>{{ u.nombre }} {{ u.apellido }}</strong></td>
                  <td>{{ u.correo }}</td>
                  <td>{{ u.telefono || '—' }}</td>
                  <td>{{ u.rol }}</td>
                  <td><app-badge variant="success">Activo</app-badge></td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </article>
    </div>
  `
})
export class Usuarios implements OnInit {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  equipo = signal<UsuarioApi[]>([]);
  mostrarForm = signal(false);
  guardando = signal(false);
  mensajeError = signal('');
  mensajeOk = signal('');

  nombre = signal('');
  apellido = signal('');
  correo = signal('');
  telefono = signal('');
  rol = signal('Vendedora');
  password = signal('');

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.http.get<UsuarioApi[]>(`${this.apiUrl}/auth/usuarios`).subscribe({
      next: lista => this.equipo.set(lista),
      error: err => this.mensajeError.set(err?.error?.detail || 'No se pudo cargar el equipo.')
    });
  }

  crearUsuario(): void {
    if (!this.nombre().trim() || !this.apellido().trim() || !this.correo().trim() || this.password().trim().length < 6) {
      this.mensajeError.set('Completa todos los campos y usa una contraseña de al menos 6 caracteres.');
      return;
    }

    this.guardando.set(true);
    this.mensajeError.set('');
    this.mensajeOk.set('');

    this.http
      .post<UsuarioApi>(`${this.apiUrl}/auth/usuarios`, {
        nombre: this.nombre().trim(),
        apellido: this.apellido().trim(),
        correo: this.correo().trim(),
        telefono: this.telefono().trim() || null,
        rol: this.rol(),
        password: this.password().trim()
      })
      .subscribe({
        next: creado => {
          this.equipo.update(list => [...list, creado]);
          this.guardando.set(false);
          this.mostrarForm.set(false);
          this.nombre.set('');
          this.apellido.set('');
          this.correo.set('');
          this.telefono.set('');
          this.password.set('');
          this.mensajeOk.set(`Usuario ${creado.nombre} registrado correctamente.`);
        },
        error: err => {
          this.guardando.set(false);
          this.mensajeError.set(err?.error?.detail || 'No se pudo registrar el usuario.');
        }
      });
  }
}
