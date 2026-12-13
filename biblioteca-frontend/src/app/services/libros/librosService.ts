import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../config/api';
import { FiltroCatalogo, LibroModel } from '../../models/libroModel';

// Consultas del catalogo (ms-biblioteca)
@Injectable({
  providedIn: 'root',
})
export class LibrosService {
  private _http = inject(HttpClient);
  private readonly apiUrl = `${API_URL.biblioteca}/biblioteca`;

  getLibros(filtro: FiltroCatalogo = {}): Observable<LibroModel[]> {
    let params = new HttpParams();
    if (filtro.texto?.trim()) {
      params = params.set('texto', filtro.texto.trim());
    }
    if (filtro.genero) {
      params = params.set('genero', filtro.genero);
    }
    if (filtro.orden) {
      params = params.set('orden', filtro.orden);
    }
    return this._http.get<LibroModel[]>(this.apiUrl, { params });
  }

  getGeneros(): Observable<string[]> {
    return this._http.get<string[]>(`${this.apiUrl}/generos`);
  }

  getOrdenes(): Observable<string[]> {
    return this._http.get<string[]>(`${this.apiUrl}/ordenes`);
  }

  getLibroById(id: number): Observable<LibroModel> {
    const params = new HttpParams().set('id', id);
    return this._http.get<LibroModel>(`${this.apiUrl}/libro`, { params });
  }
}
