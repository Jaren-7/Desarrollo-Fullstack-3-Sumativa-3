import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { FormLibro } from './form-libro';

const GESTION = 'http://localhost:8082/gestion/libro';
const BIBLIOTECA = 'http://localhost:8080/biblioteca';

const LIBRO = {
  idlibro: 3,
  titulo: 'Dune',
  autor: 'Frank Herbert',
  publicacion: 1965,
  genero: 'Ciencia Ficción',
  ejemplares: 2,
  disponibles: 2,
};

describe('FormLibro', () => {
  let fixture: ComponentFixture<FormLibro>;
  let componente: FormLibro;
  let http: HttpTestingController;
  let router: Router;

  function crear(id?: string): void {
    TestBed.configureTestingModule({
      imports: [FormLibro],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(FormLibro);
    componente = fixture.componentInstance;
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    fixture.detectChanges();
    http.expectOne(`${BIBLIOTECA}/generos`).flush(['Novela', 'Fantasía']);
  }

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('en modo creación no consulta ningún libro', () => {
    crear();

    expect(componente.modoEdicion()).toBe(false);
    expect(componente.generos()).toEqual(['Novela', 'Fantasía']);
  });

  it('valida título, año y ejemplares', () => {
    crear();
    componente.libroForm.patchValue({ titulo: '', publicacion: componente.anioActual + 1, ejemplares: 0 });

    componente.guardar();

    http.expectNone(`${GESTION}/crear`);
    expect(componente.campoInvalido('titulo')).toBe(true);
    expect(componente.campoInvalido('publicacion')).toBe(true);
    expect(componente.campoInvalido('ejemplares')).toBe(true);
  });

  it('crea el libro en ms-gestion y vuelve al catálogo', () => {
    crear();
    componente.libroForm.setValue({
      titulo: ' Rayuela ',
      autor: ' Julio Cortázar ',
      publicacion: 1963,
      genero: 'Novela',
      ejemplares: 2,
    });

    componente.guardar();

    const req = http.expectOne(`${GESTION}/crear`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body.titulo).toBe('Rayuela');
    expect(req.request.body.autor).toBe('Julio Cortázar');
    req.flush({ ...LIBRO, idlibro: 20 });

    expect(window.alert).toHaveBeenCalledWith('Libro agregado correctamente');
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
  });

  it('muestra el error de validación del servidor', () => {
    crear();
    componente.libroForm.setValue({ titulo: 'X', autor: 'Y', publicacion: 2000, genero: 'Novela', ejemplares: 1 });

    componente.guardar();
    http.expectOne(`${GESTION}/crear`).flush({ detalle: 'Género no válido' }, { status: 400, statusText: 'Bad Request' });

    expect(componente.errorServidor()).toBe('Género no válido');
    expect(componente.enviando()).toBe(false);
  });

  it('en modo edición carga el libro y agrega su género si no estaba en la lista', () => {
    crear('3');
    http.expectOne(`${BIBLIOTECA}/libro?id=3`).flush(LIBRO);

    expect(componente.modoEdicion()).toBe(true);
    expect(componente.libroForm.getRawValue().titulo).toBe('Dune');
    expect(componente.generos()).toContain('Ciencia Ficción');
    expect(componente.cargando()).toBe(false);
  });

  it('actualiza el libro con su id', () => {
    crear('3');
    http.expectOne(`${BIBLIOTECA}/libro?id=3`).flush({ ...LIBRO, genero: 'Novela' });

    componente.guardar();

    const req = http.expectOne(`${GESTION}/actualizar`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.idlibro).toBe(3);
    req.flush({ mensaje: 'ok' });

    expect(window.alert).toHaveBeenCalledWith('Libro actualizado correctamente');
  });

  it('vuelve al catálogo si el libro no existe', () => {
    crear('99');
    http
      .expectOne(`${BIBLIOTECA}/libro?id=99`)
      .flush({ detalle: 'Libro no encontrado' }, { status: 404, statusText: 'Not Found' });

    expect(window.alert).toHaveBeenCalledWith('Libro no encontrado');
    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
  });
});
