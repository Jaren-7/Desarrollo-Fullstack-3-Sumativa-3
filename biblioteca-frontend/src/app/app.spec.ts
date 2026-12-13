import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { routes } from './app.routes';
import { rolGuard } from './guards/rol-guard';

describe('App', () => {
  it('crea el componente raíz', () => {
    TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();
    expect(appConfig.providers.length).toBeGreaterThan(0);
  });

  it('protege las rutas de administración con rolGuard', () => {
    const internas = routes.find((r) => r.children)?.children ?? [];
    const roles = (path: string) => internas.find((r) => r.path === path)?.data?.['roles'];

    expect(roles('catalogo/nuevo')).toEqual(['ADMIN', 'BIBLIOTECARIO']);
    expect(roles('prestamos')).toEqual(['ADMIN', 'BIBLIOTECARIO']);
    expect(roles('usuarios')).toEqual(['ADMIN']);
    expect(internas.find((r) => r.path === 'usuarios')?.canActivate).toContain(rolGuard);
    expect(roles('catalogo')).toBeUndefined();
  });
});
