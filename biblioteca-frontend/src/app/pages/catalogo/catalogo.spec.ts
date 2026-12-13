import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Catalogo } from './catalogo';
import { LibroModel } from '../../models/libroModel';

const API = 'http://localhost:8080/biblioteca';

const LIBROS: LibroModel[] = [
  { idlibro: 1, titulo: 'Dune', autor: 'Frank Herbert', publicacion: 1965, genero: 'Ciencia Ficción', ejemplares: 1, disponibles: 1 },
  { idlibro: 2, titulo: 'El Hobbit', autor: 'J. R. R. Tolkien', publicacion: 1937, genero: 'Fantasía', ejemplares: 2, disponibles: 0 },
];

describe('Catalogo', () => {
  let fixture: ComponentFixture<Catalogo>;
  let componente: Catalogo;
  let http: HttpTestingController;
  let router: Router;

  function crear(rol: string): void {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol, nombre: 'Test' }, token: 't' }));
    TestBed.configureTestingModule({
      imports: [Catalogo],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(Catalogo);
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    fixture.detectChanges();
    http.expectOne(`${API}/generos`).flush(['Fantasía', 'Ciencia Ficción']);
    http.expectOne(`${API}/ordenes`).flush(['titulo', 'autor']);
  }

  function cargarLibros(libros = LIBROS): void {
    http.expectOne(`${API}?orden=titulo`).flush(libros);
    fixture.detectChanges();
  }

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('carga géneros, órdenes y libros desde la API', () => {
    crear('LECTOR');
    cargarLibros();

    expect(componente.generos()).toEqual(['Fantasía', 'Ciencia Ficción']);
    expect(componente.libros()).toHaveLength(2);
    expect(componente.cargando()).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('El Hobbit');
  });

  it('muestra las acciones de gestión solo al personal', () => {
    crear('BIBLIOTECARIO');
    cargarLibros();

    expect(fixture.nativeElement.textContent).toContain('Dune');
    expect(componente['auth'].esPersonal()).toBe(true);
  });

  it('muestra el error si la API no responde', () => {
    crear('LECTOR');
    http.expectOne(`${API}?orden=titulo`).flush(null, { status: 0, statusText: 'Unknown Error' });

    expect(componente.error()).toContain('No fue posible conectar');
    expect(componente.cargando()).toBe(false);
  });

  it('vuelve a consultar al cambiar los filtros', () => {
    vi.useFakeTimers();
    crear('LECTOR');
    cargarLibros();

    componente.filtroForm.patchValue({ texto: 'dune', genero: 'Fantasía' });
    vi.advanceTimersByTime(300);

    http.expectOne((req) => req.url === API && req.params.get('texto') === 'dune').flush([LIBROS[0]]);
    expect(componente.libros()).toHaveLength(1);

    componente.limpiarFiltros();
    vi.advanceTimersByTime(300);
    cargarLibros();
    expect(componente.filtroForm.getRawValue()).toEqual({ texto: '', genero: '', orden: 'titulo' });
  });

  it('no solicita el préstamo si el usuario cancela', () => {
    crear('LECTOR');
    cargarLibros();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);

    componente.solicitarPrestamo(LIBROS[0]);

    expect(confirmar).toHaveBeenCalled();
    http.expectNone('http://localhost:8080/prestamos/crear');
  });

  it('solicita un préstamo y recarga el catálogo', () => {
    crear('LECTOR');
    cargarLibros();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    componente.solicitarPrestamo(LIBROS[0]);
    expect(componente.procesando()).toBe(1);

    const req = http.expectOne('http://localhost:8080/prestamos/crear');
    expect(req.request.body).toEqual({ idlibro: 1 });
    req.flush({ fecha_limite: '2026-12-26T00:00:00' });

    expect(componente.procesando()).toBeNull();
    expect(window.alert).toHaveBeenCalled();
    cargarLibros();
  });

  it('informa el rechazo del préstamo', () => {
    crear('LECTOR');
    cargarLibros();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    componente.solicitarPrestamo(LIBROS[1]);
    http
      .expectOne('http://localhost:8080/prestamos/crear')
      .flush({ detalle: 'No hay ejemplares disponibles de este libro' }, { status: 400, statusText: 'Bad Request' });

    expect(window.alert).toHaveBeenCalledWith('No hay ejemplares disponibles de este libro');
    expect(componente.procesando()).toBeNull();
  });

  it('navega a la edición de un libro', () => {
    crear('BIBLIOTECARIO');
    cargarLibros();

    componente.editarLibro(2);

    expect(router.navigate).toHaveBeenCalledWith(['/catalogo/editar', 2]);
  });

  it('elimina un libro mediante ms-gestion', () => {
    crear('ADMIN');
    cargarLibros();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);

    componente.eliminarLibro(LIBROS[0]);
    http.expectNone('http://localhost:8082/gestion/libro/eliminar?id=1');

    confirmar.mockReturnValue(true);
    componente.eliminarLibro(LIBROS[0]);
    const req = http.expectOne('http://localhost:8082/gestion/libro/eliminar?id=1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(window.alert).toHaveBeenCalledWith('Libro eliminado correctamente');
    cargarLibros([LIBROS[1]]);
  });

  it('muestra el error al eliminar un libro con préstamos activos', () => {
    crear('ADMIN');
    cargarLibros();
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    componente.eliminarLibro(LIBROS[1]);
    http
      .expectOne('http://localhost:8082/gestion/libro/eliminar?id=2')
      .flush({ detalle: 'No se puede eliminar un libro con préstamos activos' }, { status: 400, statusText: 'Bad Request' });

    expect(window.alert).toHaveBeenCalledWith('No se puede eliminar un libro con préstamos activos');
  });
});
