import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface UsuarioSesion {
  id_usuario: number;
  nombre: string;
  apellido: string;
  rol: string;
  correo: string;
}

export interface LoginResponse extends UsuarioSesion {
  access_token: string;
  token_type: string;
}

const TOKEN_KEY = 'dnaida_access_token';
const USER_KEY = 'dnaida_usuario_sesion';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  readonly token = signal<string | null>(this.leerStorage(TOKEN_KEY));
  readonly usuario = signal<UsuarioSesion | null>(this.leerUsuarioStorage());
  readonly estaAutenticado = computed(() => Boolean(this.token()));

  login(usuario: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiUrl}/auth/login`, { usuario, password })
      .pipe(
        tap(res => {
          const sesion: UsuarioSesion = {
            id_usuario: res.id_usuario,
            nombre: res.nombre,
            apellido: res.apellido,
            rol: res.rol,
            correo: res.correo
          };
          this.token.set(res.access_token);
          this.usuario.set(sesion);
          this.guardarStorage(TOKEN_KEY, res.access_token);
          this.guardarStorage(USER_KEY, JSON.stringify(sesion));
        })
      );
  }

  logout(): void {
    this.token.set(null);
    this.usuario.set(null);
    this.eliminarStorage(TOKEN_KEY);
    this.eliminarStorage(USER_KEY);
  }

  tieneRol(...roles: string[]): boolean {
    const rolActual = (this.usuario()?.rol || '').trim().toLowerCase();
    if (!rolActual) return false;
    return roles.some(r => r.trim().toLowerCase() === rolActual);
  }

  private leerStorage(key: string): string | null {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }

  private leerUsuarioStorage(): UsuarioSesion | null {
    const raw = this.leerStorage(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UsuarioSesion;
    } catch {
      return null;
    }
  }

  private guardarStorage(key: string, value: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
    } catch {
      // Ignorar si storage no está disponible
    }
  }

  private eliminarStorage(key: string): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
    } catch {
      // Ignorar si storage no está disponible
    }
  }
}
