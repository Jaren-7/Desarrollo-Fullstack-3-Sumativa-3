import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PrestamosService } from './prestamosService';

const API = 'http://localhost:8080/prestamos';

describe('PrestamosService', () => {
  let servicio: PrestamosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(PrestamosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista préstamos con y sin filtro de estado', () => {
    servicio.getPrestamos('ACTIVO').subscribe();
    expect(http.expectOne(`${API}?estado=ACTIVO`).request.method).toBe('GET');

    servicio.getPrestamos('').subscribe();
    http.expectOne(API).flush([]);
  });

  it('obtiene los préstamos del usuario autenticado', () => {
    servicio.getMisPrestamos().subscribe((p) => expect(p).toEqual([]));
    http.expectOne(`${API}/mios`).flush([]);
  });

  it('solicita un préstamo enviando solo el id del libro', () => {
    servicio.solicitarPrestamo(7).subscribe();

    const req = http.expectOne(`${API}/crear`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ idlibro: 7 });
    req.flush({});
  });

  it('devuelve y elimina préstamos', () => {
    servicio.devolverPrestamo(3).subscribe((r) => expect(r.mensaje).toBe('ok'));
    const devolver = http.expectOne(`${API}/devolver?id=3`);
    expect(devolver.request.method).toBe('PUT');
    devolver.flush({ mensaje: 'ok' });

    servicio.eliminarPrestamo(3).subscribe();
    expect(http.expectOne(`${API}/eliminar?id=3`).request.method).toBe('DELETE');
  });
});
