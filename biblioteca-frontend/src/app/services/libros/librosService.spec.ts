import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { LibrosService } from './librosService';
import { LibroModel } from '../../models/libroModel';

const API = 'http://localhost:8080/biblioteca';

const LIBRO: LibroModel = {
  idlibro: 7,
  titulo: 'Dune',
  autor: 'Frank Herbert',
  publicacion: 1965,
  genero: 'Ciencia Ficción',
  ejemplares: 2,
  disponibles: 1,
};

describe('LibrosService', () => {
  let servicio: LibrosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(LibrosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista el catálogo sin filtros', () => {
    servicio.getLibros().subscribe((libros) => {
      expect(libros).toHaveLength(1);
      expect(libros[0].idlibro).toBe(7);
    });

    const req = http.expectOne(API);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    req.flush([LIBRO]);
  });

  it('envía solo los filtros con valor', () => {
    servicio.getLibros({ texto: '  dune ', genero: 'Novela', orden: 'autor' }).subscribe();
    const conFiltros = http.expectOne(`${API}?texto=dune&genero=Novela&orden=autor`);
    expect(conFiltros.request.params.get('texto')).toBe('dune');
    conFiltros.flush([]);

    servicio.getLibros({ texto: '   ', genero: '', orden: '' }).subscribe();
    const sinFiltros = http.expectOne(API);
    expect(sinFiltros.request.params.keys()).toEqual([]);
    sinFiltros.flush([]);
  });

  it('obtiene géneros, órdenes y el detalle de un libro', () => {
    servicio.getGeneros().subscribe((g) => expect(g).toEqual(['Novela']));
    http.expectOne(`${API}/generos`).flush(['Novela']);

    servicio.getOrdenes().subscribe((o) => expect(o).toEqual(['titulo']));
    http.expectOne(`${API}/ordenes`).flush(['titulo']);

    servicio.getLibroById(7).subscribe((l) => expect(l.titulo).toBe('Dune'));
    http.expectOne(`${API}/libro?id=7`).flush(LIBRO);
  });

  it('propaga el error 404 del detalle', () => {
    servicio.getLibroById(99).subscribe({
      next: () => {
        throw new Error('No esperado');
      },
      error: (e) => expect(e.status).toBe(404),
    });

    http.expectOne(`${API}/libro?id=99`).flush({ detalle: 'Libro no encontrado' }, { status: 404, statusText: 'Not Found' });
  });
});
