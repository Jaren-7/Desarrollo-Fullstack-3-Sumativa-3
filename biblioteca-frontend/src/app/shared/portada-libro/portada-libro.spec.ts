import { TestBed } from '@angular/core/testing';
import { PortadaLibro, archivoPortada } from './portada-libro';

describe('PortadaLibro', () => {
  it('genera el nombre de archivo sin tildes ni símbolos', () => {
    expect(archivoPortada('Cien años de soledad')).toBe('img/libros/cien-anos-de-soledad.jpg');
    expect(archivoPortada('Sapiens: de animales a dioses')).toBe('img/libros/sapiens-de-animales-a-dioses.jpg');
    expect(archivoPortada('¿1984?')).toBe('img/libros/1984.jpg');
  });

  it('usa el logo cuando la portada no carga', () => {
    TestBed.configureTestingModule({ imports: [PortadaLibro] });
    const fixture = TestBed.createComponent(PortadaLibro);
    fixture.componentRef.setInput('titulo', 'Dune');
    fixture.detectChanges();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
    expect(img.getAttribute('src')).toBe('img/libros/dune.jpg');
    expect(img.alt).toBe('Portada de Dune');

    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(img.getAttribute('src')).toBe('img/logo.png');
  });
});
