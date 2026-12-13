import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Prestamos } from './prestamos';
import { PrestamoModel } from '../../models/prestamoModel';

const API = 'http://localhost:8080/prestamos';

const base = { fecha_prestamo: '2026-12-01', fecha_limite: '2026-12-15', fecha_devolucion: null, autor: 'X', idlibro: 1 };

const PRESTAMOS: PrestamoModel[] = [
  { ...base, idprestamo: 1, titulo: 'El Hobbit', username: 'lector1', estado: 'ACTIVO', vencido: false },
  { ...base, idprestamo: 2, titulo: 'Dune', username: 'lector2', estado: 'ACTIVO', vencido: true },
];

describe('Prestamos', () => {
  let componente: Prestamos;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol: 'ADMIN' }, token: 't' }));
    TestBed.configureTestingModule({
      imports: [Prestamos],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Prestamos);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    http.expectOne(`${API}?estado=ACTIVO`).flush(PRESTAMOS);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('carga los préstamos activos y cuenta los vencidos', () => {
    expect(componente.prestamos()).toHaveLength(2);
    expect(componente.totalVencidos()).toBe(1);
  });

  it('filtra por texto y por vencidos', () => {
    componente.busqueda.set('LECTOR2');
    expect(componente.prestamosFiltrados().map((p) => p.idprestamo)).toEqual([2]);

    componente.busqueda.set('hobbit');
    expect(componente.prestamosFiltrados().map((p) => p.idprestamo)).toEqual([1]);

    componente.busqueda.set('');
    componente.soloVencidos.set(true);
    expect(componente.prestamosFiltrados().map((p) => p.idprestamo)).toEqual([2]);
  });

  it('cambia el estado consultado', () => {
    componente.cambiarEstado('');
    http.expectOne(API).flush([]);

    expect(componente.estado()).toBe('');
    expect(componente.prestamos()).toEqual([]);
  });

  it('muestra el error al cargar', () => {
    componente.cambiarEstado('DEVUELTO');
    http
      .expectOne(`${API}?estado=DEVUELTO`)
      .flush({ mensaje: 'Acceso denegado' }, { status: 403, statusText: 'Forbidden' });

    expect(componente.error()).toBe('Acceso denegado');
  });

  it('registra la devolución tras confirmar', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    componente.devolver(PRESTAMOS[0]);
    http.expectNone(`${API}/devolver?id=1`);

    confirmar.mockReturnValue(true);
    componente.devolver(PRESTAMOS[0]);
    http.expectOne(`${API}/devolver?id=1`).flush({ mensaje: 'Préstamo 1 devuelto con éxito' });

    expect(window.alert).toHaveBeenCalledWith('Préstamo 1 devuelto con éxito');
    http.expectOne(`${API}?estado=ACTIVO`).flush([PRESTAMOS[1]]);
  });

  it('informa el error al devolver', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    componente.devolver(PRESTAMOS[0]);
    http
      .expectOne(`${API}/devolver?id=1`)
      .flush({ detalle: 'El préstamo ya se encuentra DEVUELTO' }, { status: 400, statusText: 'Bad Request' });

    expect(window.alert).toHaveBeenCalledWith('El préstamo ya se encuentra DEVUELTO');
  });

  it('elimina un préstamo tras confirmar', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    componente.eliminar(PRESTAMOS[1]);
    http.expectNone(`${API}/eliminar?id=2`);

    confirmar.mockReturnValue(true);
    componente.eliminar(PRESTAMOS[1]);
    http.expectOne(`${API}/eliminar?id=2`).flush(null);
    expect(window.alert).toHaveBeenCalledWith('Préstamo eliminado correctamente');
    http.expectOne(`${API}?estado=ACTIVO`).flush([]);

    componente.eliminar(PRESTAMOS[0]);
    http
      .expectOne(`${API}/eliminar?id=1`)
      .flush({ detalle: 'Préstamo no encontrado' }, { status: 404, statusText: 'Not Found' });
    expect(window.alert).toHaveBeenCalledWith('Préstamo no encontrado');
  });
});
