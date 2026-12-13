import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../config/api';
import {
  MensajeResponse,
  PerfilRequest,
  RecuperacionResponse,
  RegistroRequest,
  UsuarioCreateRequest,
  UsuarioModel,
  UsuarioUpdateRequest,
} from '../../models/usuarioModel';

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  private _http = inject(HttpClient);
  private readonly apiUrl = `${API_URL.usuarios}/usuarios`;

  registrar(request: RegistroRequest): Observable<UsuarioModel> {
    return this._http.post<UsuarioModel>(`${this.apiUrl}/registro`, request);
  }

  verificarEmail(email: string): Observable<RecuperacionResponse> {
    return this._http.post<RecuperacionResponse>(`${this.apiUrl}/recuperar`, { email });
  }

  restablecerPassword(email: string, nuevaPassword: string): Observable<MensajeResponse> {
    return this._http.put<MensajeResponse>(`${this.apiUrl}/recuperar/restablecer`, {
      email,
      nuevaPassword,
    });
  }

  getPerfil(): Observable<UsuarioModel> {
    return this._http.get<UsuarioModel>(`${this.apiUrl}/perfil`);
  }

  actualizarPerfil(request: PerfilRequest): Observable<UsuarioModel> {
    return this._http.put<UsuarioModel>(`${this.apiUrl}/perfil`, request);
  }

  getUsuarios(): Observable<UsuarioModel[]> {
    return this._http.get<UsuarioModel[]>(this.apiUrl);
  }

  crearUsuario(request: UsuarioCreateRequest): Observable<UsuarioModel> {
    return this._http.post<UsuarioModel>(`${this.apiUrl}/crear`, request);
  }

  actualizarUsuario(request: UsuarioUpdateRequest): Observable<MensajeResponse> {
    return this._http.put<MensajeResponse>(`${this.apiUrl}/actualizar`, request);
  }

  eliminarUsuario(id: number): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this._http.delete<void>(`${this.apiUrl}/eliminar`, { params });
  }
}
