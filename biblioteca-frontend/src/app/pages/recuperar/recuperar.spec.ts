import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Recuperar } from './recuperar';

const API = 'http://localhost:8081/usuarios/recuperar';

describe('Recuperar', () => {
  let componente: Recuperar;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Recuperar],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Recuperar);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  function verificar(): void {
    componente.emailForm.setValue({ email: 'lector1@correo.cl' });
    componente.verificarEmail();
    http.expectOne(API).flush({ mensaje: 'ok', username: 'lector1' });
  }

  it('no consulta con un correo inválido', () => {
    componente.emailForm.setValue({ email: 'correo' });
    componente.verificarEmail();

    http.expectNone(API);
    expect(componente.emailInvalido()).toBe(true);
  });

  it('verifica el correo y bloquea el formulario de email', () => {
    verificar();

    expect(componente.usernameVerificado()).toBe('lector1');
    expect(componente.emailForm.disabled).toBe(true);
  });

  it('informa si el correo no está registrado', () => {
    componente.emailForm.setValue({ email: 'nadie@correo.cl' });
    componente.verificarEmail();
    http.expectOne(API).flush({ detalle: 'No existe una cuenta con ese correo' }, { status: 404, statusText: 'Not Found' });

    expect(componente.errorServidor()).toBe('No existe una cuenta con ese correo');
    expect(componente.usernameVerificado()).toBe('');
  });

  it('valida la nueva contraseña antes de restablecer', () => {
    verificar();
    componente.passwordForm.setValue({ nuevaPassword: 'corta', confirmPassword: 'otra' });
    componente.restablecer();

    http.expectNone(`${API}/restablecer`);
    expect(componente.campoInvalido('nuevaPassword')).toBe(true);
    expect(componente.passwordsDistintas()).toBe(true);
  });

  it('restablece la contraseña y vuelve al login', () => {
    verificar();
    componente.passwordForm.setValue({ nuevaPassword: 'Nueva2026', confirmPassword: 'Nueva2026' });
    componente.restablecer();

    const req = http.expectOne(`${API}/restablecer`);
    expect(req.request.body).toEqual({ email: 'lector1@correo.cl', nuevaPassword: 'Nueva2026' });
    req.flush({ mensaje: 'Contraseña actualizada' });

    expect(window.alert).toHaveBeenCalledWith('Contraseña actualizada');
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('muestra el error del servidor al restablecer', () => {
    verificar();
    componente.passwordForm.setValue({ nuevaPassword: 'Nueva2026', confirmPassword: 'Nueva2026' });
    componente.restablecer();
    http.expectOne(`${API}/restablecer`).flush({ mensaje: 'Error' }, { status: 400, statusText: 'Bad Request' });

    expect(componente.errorServidor()).toBe('Error');
  });

  it('permite volver a ingresar otro correo', () => {
    verificar();
    componente.cambiarEmail();

    expect(componente.usernameVerificado()).toBe('');
    expect(componente.emailForm.enabled).toBe(true);
  });
});
