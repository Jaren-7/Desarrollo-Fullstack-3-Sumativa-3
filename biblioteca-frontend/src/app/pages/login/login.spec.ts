import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';

describe('Login', () => {
  let componente: Login;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [Login],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => http.verify());

  it('no envía el formulario vacío y marca los campos', () => {
    componente.login();

    http.expectNone('http://localhost:8081/usuarios/login');
    expect(componente.campoInvalido('username')).toBe(true);
    expect(componente.campoInvalido('password')).toBe(true);
  });

  it('inicia sesión y redirige al catálogo', () => {
    componente.loginForm.setValue({ username: ' admin ', password: 'Admin123' });
    componente.login();

    const req = http.expectOne('http://localhost:8081/usuarios/login');
    expect(req.request.body.username).toBe('admin');
    req.flush({ idusuario: 1, username: 'admin', rol: 'ADMIN' });

    expect(router.navigate).toHaveBeenCalledWith(['/catalogo']);
    expect(componente.enviando()).toBe(false);
  });

  it('muestra el error de credenciales y no redirige', () => {
    componente.loginForm.setValue({ username: 'admin', password: 'mala' });
    componente.login();

    http.expectOne('http://localhost:8081/usuarios/login').flush(null, { status: 401, statusText: 'Unauthorized' });

    expect(componente.errorServidor()).toBe('Usuario o contraseña incorrectos');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
