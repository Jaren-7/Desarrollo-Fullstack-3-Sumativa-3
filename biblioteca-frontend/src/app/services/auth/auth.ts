import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../../config/api';
import { Rol, SesionModel, UsuarioModel } from '../../models/usuarioModel';

const CLAVE_SESION = 'sesionBiblioteca';

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private _http = inject(HttpClient);

  private _sesion = signal<SesionModel | null>(this.leerSesion());

  readonly sesion = this._sesion.asReadonly();
  readonly usuario = computed(() => this._sesion()?.usuario ?? null);
  readonly estaLogueado = computed(() => this._sesion() !== null);
  readonly rol = computed<Rol | null>(() => this._sesion()?.usuario.rol ?? null);
  readonly esAdmin = computed(() => this.rol() === 'ADMIN');
  readonly esPersonal = computed(() => this.rol() === 'ADMIN' || this.rol() === 'BIBLIOTECARIO');

  iniciarSesion(username: string, password: string): Observable<UsuarioModel> {
    return this._http
      .post<UsuarioModel>(`${API_URL.usuarios}/usuarios/login`, { username, password })
      .pipe(tap((usuario) => this.guardarSesion(usuario, this.crearToken(username, password))));
  }

  cerrarSesion(): void {
    sessionStorage.removeItem(CLAVE_SESION);
    this._sesion.set(null);
  }

  actualizarUsuario(usuario: UsuarioModel, nuevaPassword?: string): void {
    const sesion = this._sesion();
    if (!sesion) {
      return;
    }
    const token = nuevaPassword ? this.crearToken(usuario.username, nuevaPassword) : sesion.token;
    this.guardarSesion(usuario, token);
  }

  tieneRol(roles: Rol[]): boolean {
    const rol = this.rol();
    return rol !== null && roles.includes(rol);
  }

  obtenerToken(): string | null {
    return this._sesion()?.token ?? null;
  }

  private guardarSesion(usuario: UsuarioModel, token: string): void {
    const sesion: SesionModel = { usuario, token };
    sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    this._sesion.set(sesion);
  }

  private leerSesion(): SesionModel | null {
    try {
      return JSON.parse(sessionStorage.getItem(CLAVE_SESION) || 'null');
    } catch {
      return null;
    }
  }

  private crearToken(username: string, password: string): string {
    const bytes = new TextEncoder().encode(`${username}:${password}`);
    return btoa(String.fromCharCode(...bytes));
  }
}
