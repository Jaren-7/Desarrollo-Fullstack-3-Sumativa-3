import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth-interceptor';
import { Auth } from '../services/auth/auth';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let router: Router;

  function configurar(conSesion: boolean): void {
    sessionStorage.clear();
    if (conSesion) {
      sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: { rol: 'ADMIN' }, token: 'dG9rZW4=' }));
    }
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
  }

  afterEach(() => {
    backend.verify();
    vi.restoreAllMocks();
  });

  it('agrega la cabecera Basic a los tres microservicios', () => {
    configurar(true);
    for (const url of ['http://localhost:8080/biblioteca', 'http://localhost:8081/usuarios', 'http://localhost:8082/gestion/libro/crear']) {
      http.get(url).subscribe();
      expect(backend.expectOne(url).request.headers.get('Authorization')).toBe('Basic dG9rZW4=');
    }
  });

  it('no envía credenciales a rutas públicas ni a otros dominios', () => {
    configurar(true);
    http.post('http://localhost:8081/usuarios/login', {}).subscribe();
    expect(backend.expectOne('http://localhost:8081/usuarios/login').request.headers.has('Authorization')).toBe(false);

    http.get('https://otro.cl/api').subscribe();
    expect(backend.expectOne('https://otro.cl/api').request.headers.has('Authorization')).toBe(false);
  });

  it('sin sesión no agrega la cabecera', () => {
    configurar(false);
    http.get('http://localhost:8080/biblioteca').subscribe();
    expect(backend.expectOne('http://localhost:8080/biblioteca').request.headers.has('Authorization')).toBe(false);
  });

  it('cierra la sesión cuando la API responde 401', () => {
    configurar(true);
    http.get('http://localhost:8080/prestamos/mios').subscribe({ error: (e) => expect(e.status).toBe(401) });
    backend.expectOne('http://localhost:8080/prestamos/mios').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(Auth).estaLogueado()).toBe(false);
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('no cierra la sesión ante un 403 o un 401 del login', () => {
    configurar(true);
    http.delete('http://localhost:8082/gestion/libro/eliminar').subscribe({ error: () => undefined });
    backend.expectOne('http://localhost:8082/gestion/libro/eliminar').flush({}, { status: 403, statusText: 'Forbidden' });

    http.post('http://localhost:8081/usuarios/login', {}).subscribe({ error: () => undefined });
    backend.expectOne('http://localhost:8081/usuarios/login').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(TestBed.inject(Auth).estaLogueado()).toBe(true);
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
