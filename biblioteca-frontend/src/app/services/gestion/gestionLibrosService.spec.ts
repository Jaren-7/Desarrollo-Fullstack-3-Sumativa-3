import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { GestionLibrosService } from './gestionLibrosService';
import { LibroRequest } from '../../models/libroModel';

const API = 'http://localhost:8082/gestion/libro';

const NUEVO: LibroRequest = {
  titulo: 'Rayuela',
  autor: 'Julio Cortázar',
  publicacion: 1963,
  genero: 'Novela',
  ejemplares: 2,
};

describe('GestionLibrosService', () => {
  let servicio: GestionLibrosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(GestionLibrosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('crea un libro en ms-gestion', () => {
    servicio.crearLibro(NUEVO).subscribe((libro) => expect(libro.idlibro).toBe(20));

    const req = http.expectOne(`${API}/crear`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(NUEVO);
    req.flush({ ...NUEVO, idlibro: 20, disponibles: 2 });
  });

  it('actualiza un libro', () => {
    servicio.actualizarLibro({ ...NUEVO, idlibro: 20 }).subscribe((r) => expect(r.mensaje).toContain('éxito'));

    const req = http.expectOne(`${API}/actualizar`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.idlibro).toBe(20);
    req.flush({ mensaje: 'Libro actualizado con éxito' });
  });

  it('elimina un libro por id', () => {
    servicio.eliminarLibro(20).subscribe();

    const req = http.expectOne(`${API}/eliminar?id=20`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('propaga el rechazo 403 cuando el rol no tiene permiso', () => {
    servicio.crearLibro(NUEVO).subscribe({
      next: () => {
        throw new Error('No esperado');
      },
      error: (e) => expect(e.status).toBe(403),
    });

    http.expectOne(`${API}/crear`).flush({ mensaje: 'Acceso denegado' }, { status: 403, statusText: 'Forbidden' });
  });
});
