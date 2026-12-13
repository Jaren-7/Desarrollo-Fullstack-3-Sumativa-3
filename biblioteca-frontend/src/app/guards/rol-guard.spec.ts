import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { rolGuard } from './rol-guard';

const estado = {} as RouterStateSnapshot;

function rutaConRoles(roles?: string[]): ActivatedRouteSnapshot {
  return { data: roles ? { roles } : {} } as unknown as ActivatedRouteSnapshot;
}

function sesionCon(rol: string): void {
  sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol }, token: 't' }));
  TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
}

describe('rolGuard', () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it('permite el acceso si el rol está autorizado', () => {
    sesionCon('BIBLIOTECARIO');
    const resultado = TestBed.runInInjectionContext(() => rolGuard(rutaConRoles(['ADMIN', 'BIBLIOTECARIO']), estado));
    expect(resultado).toBe(true);
    expect(window.alert).not.toHaveBeenCalled();
  });

  it('rechaza a un lector en una ruta de administración', () => {
    sesionCon('LECTOR');
    const resultado = TestBed.runInInjectionContext(() => rolGuard(rutaConRoles(['ADMIN']), estado)) as UrlTree;
    expect(resultado.toString()).toBe('/catalogo');
    expect(window.alert).toHaveBeenCalled();
  });

  it('rechaza si la ruta no declara roles', () => {
    sesionCon('ADMIN');
    const resultado = TestBed.runInInjectionContext(() => rolGuard(rutaConRoles(), estado)) as UrlTree;
    expect(resultado.toString()).toBe('/catalogo');
  });
});
