import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authGuard, invitadoGuard } from './auth-guard';

const ruta = {} as ActivatedRouteSnapshot;
const estado = {} as RouterStateSnapshot;

function configurar(conSesion: boolean): void {
  sessionStorage.clear();
  if (conSesion) {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol: 'LECTOR' }, token: 't' }));
  }
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
}

describe('authGuard e invitadoGuard', () => {
  it('authGuard deja pasar a un usuario con sesión', () => {
    configurar(true);
    expect(TestBed.runInInjectionContext(() => authGuard(ruta, estado))).toBe(true);
  });

  it('authGuard redirige al login sin sesión', () => {
    configurar(false);
    const resultado = TestBed.runInInjectionContext(() => authGuard(ruta, estado)) as UrlTree;
    expect(resultado.toString()).toBe('/login');
  });

  it('invitadoGuard permite el login solo sin sesión', () => {
    configurar(false);
    expect(TestBed.runInInjectionContext(() => invitadoGuard(ruta, estado))).toBe(true);
  });

  it('invitadoGuard envía al catálogo si ya hay sesión', () => {
    configurar(true);
    const resultado = TestBed.runInInjectionContext(() => invitadoGuard(ruta, estado)) as UrlTree;
    expect(resultado.toString()).toBe('/catalogo');
  });
});
