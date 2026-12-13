import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../config/api';
import { LibroModel, LibroRequest } from '../../models/libroModel';
import { MensajeResponse } from '../../models/usuarioModel';

// Operaciones de administracion del catalogo (ms-gestion). Solo ADMIN y BIBLIOTECARIO.
@Injectable({
  providedIn: 'root',
})
export class GestionLibrosService {
  private _http = inject(HttpClient);
  private readonly apiUrl = `${API_URL.gestion}/gestion/libro`;

  crearLibro(libro: LibroRequest): Observable<LibroModel> {
    return this._http.post<LibroModel>(`${this.apiUrl}/crear`, libro);
  }

  actualizarLibro(libro: LibroRequest): Observable<MensajeResponse> {
    return this._http.put<MensajeResponse>(`${this.apiUrl}/actualizar`, libro);
  }

  eliminarLibro(id: number): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this._http.delete<void>(`${this.apiUrl}/eliminar`, { params });
  }
}
