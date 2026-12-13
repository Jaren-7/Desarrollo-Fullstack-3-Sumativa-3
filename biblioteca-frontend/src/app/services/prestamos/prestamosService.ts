import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../config/api';
import { EstadoPrestamo, PrestamoModel } from '../../models/prestamoModel';
import { MensajeResponse } from '../../models/usuarioModel';

@Injectable({
  providedIn: 'root',
})
export class PrestamosService {
  private _http = inject(HttpClient);
  private readonly apiUrl = `${API_URL.biblioteca}/prestamos`;

  getPrestamos(estado?: EstadoPrestamo | ''): Observable<PrestamoModel[]> {
    let params = new HttpParams();
    if (estado) {
      params = params.set('estado', estado);
    }
    return this._http.get<PrestamoModel[]>(this.apiUrl, { params });
  }

  getMisPrestamos(): Observable<PrestamoModel[]> {
    return this._http.get<PrestamoModel[]>(`${this.apiUrl}/mios`);
  }

  solicitarPrestamo(idlibro: number): Observable<PrestamoModel> {
    return this._http.post<PrestamoModel>(`${this.apiUrl}/crear`, { idlibro });
  }

  devolverPrestamo(id: number): Observable<MensajeResponse> {
    const params = new HttpParams().set('id', id);
    return this._http.put<MensajeResponse>(`${this.apiUrl}/devolver`, null, { params });
  }

  eliminarPrestamo(id: number): Observable<void> {
    const params = new HttpParams().set('id', id);
    return this._http.delete<void>(`${this.apiUrl}/eliminar`, { params });
  }
}
