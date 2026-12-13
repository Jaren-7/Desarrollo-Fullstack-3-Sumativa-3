import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { MisPrestamos } from './mis-prestamos';
import { PrestamoModel } from '../../models/prestamoModel';

const URL = 'http://localhost:8080/prestamos/mios';

function fechaEnDias(dias: number): string {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  return fecha.toISOString();
}

const base = { autor: 'Autor', username: 'lector1', fecha_devolucion: null, vencido: false };

const PRESTAMOS: PrestamoModel[] = [
  { ...base, idprestamo: 1, idlibro: 5, titulo: 'El Hobbit', fecha_prestamo: fechaEnDias(-2), fecha_limite: fechaEnDias(12), estado: 'ACTIVO' },
  { ...base, idprestamo: 2, idlibro: 8, titulo: 'Dune', fecha_prestamo: fechaEnDias(-20), fecha_limite: fechaEnDias(-6), estado: 'ACTIVO', vencido: true },
  {
    ...base,
    idprestamo: 3,
    idlibro: 7,
    titulo: 'Fahrenheit 451',
    fecha_prestamo: fechaEnDias(-30),
    fecha_limite: fechaEnDias(-16),
    fecha_devolucion: fechaEnDias(-20),
    estado: 'DEVUELTO',
  },
];

describe('MisPrestamos', () => {
  let componente: MisPrestamos;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MisPrestamos],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(MisPrestamos);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('separa préstamos activos, vencidos e historial', () => {
    http.expectOne(URL).flush(PRESTAMOS);

    expect(componente.activos()).toHaveLength(2);
    expect(componente.historial()).toHaveLength(1);
    expect(componente.vencidos()).toBe(1);
    expect(componente.cargando()).toBe(false);
  });

  it('calcula los días restantes hasta la fecha límite', () => {
    http.expectOne(URL).flush(PRESTAMOS);

    expect(componente.diasRestantes(PRESTAMOS[0])).toBe(12);
    expect(componente.diasRestantes(PRESTAMOS[1])).toBe(-6);
  });

  it('muestra el error al cargar', () => {
    http.expectOne(URL).flush({ mensaje: 'Error interno del servidor' }, { status: 500, statusText: 'Server Error' });

    expect(componente.error()).toBe('Error interno del servidor');
    expect(componente.prestamos()).toEqual([]);
  });
});
