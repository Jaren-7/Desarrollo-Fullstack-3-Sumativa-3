import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { Navbar } from './navbar';
import { Auth } from '../../services/auth/auth';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;

  function crear(rol: string): void {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol, nombre: 'Usuario Test' }, token: 't' }));
    TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [provideHttpClient(), provideRouter([])],
    });
    fixture = TestBed.createComponent(Navbar);
    fixture.detectChanges();
  }

  it.each([
    ['LECTOR', false, false],
    ['BIBLIOTECARIO', true, false],
    ['ADMIN', true, true],
  ])('muestra las opciones según el rol %s', (rol, gestionPrestamos, usuarios) => {
    crear(rol);
    const texto: string = fixture.nativeElement.textContent;

    expect(texto).toContain('Catálogo');
    expect(texto).toContain('Usuario Test');
    expect(texto.includes('Gestión de préstamos')).toBe(gestionPrestamos);
    expect(texto.includes('Usuarios')).toBe(usuarios);
  });

  it('abre y cierra el menú móvil', () => {
    crear('LECTOR');
    const navbar = fixture.componentInstance;

    navbar.alternarMenu();
    expect(navbar.menuAbierto).toBe(true);

    navbar.cerrarMenu();
    expect(navbar.menuAbierto).toBe(false);
  });

  it('cierra la sesión y vuelve al login', () => {
    crear('LECTOR');
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture.componentInstance.cerrarSesion();

    expect(TestBed.inject(Auth).estaLogueado()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });
});
