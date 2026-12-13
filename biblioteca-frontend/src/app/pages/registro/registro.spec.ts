import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Registro } from './registro';

const URL = 'http://localhost:8081/usuarios/registro';

describe('Registro', () => {
  let componente: Registro;
  let http: HttpTestingController;
  let router: Router;

  const valido = {
    nombre: 'Ana Pérez',
    username: 'aperez',
    email: 'ana@correo.cl',
    password: 'Clave2026',
    confirmPassword: 'Clave2026',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Registro],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Registro);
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

  it('valida los campos antes de enviar', () => {
    componente.registroForm.patchValue({ ...valido, username: 'ab', email: 'no-es-correo' });
    componente.registrar();

    http.expectNone(URL);
    expect(componente.campoInvalido('username')).toBe(true);
    expect(componente.campoInvalido('email')).toBe(true);
    expect(componente.campoInvalido('nombre')).toBe(false);
  });

  it('detecta contraseñas distintas', () => {
    componente.registroForm.patchValue({ ...valido, confirmPassword: 'Otra2026' });
    componente.registroForm.controls.confirmPassword.markAsTouched();

    expect(componente.passwordsDistintas()).toBe(true);
    expect(componente.registroForm.invalid).toBe(true);
  });

  it('registra la cuenta y vuelve al login', () => {
    componente.registroForm.setValue(valido);
    componente.registrar();

    const req = http.expectOne(URL);
    expect(req.request.body).toEqual({
      nombre: 'Ana Pérez',
      username: 'aperez',
      email: 'ana@correo.cl',
      password: 'Clave2026',
    });
    req.flush({});

    expect(window.alert).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('muestra el error cuando el usuario ya existe', () => {
    componente.registroForm.setValue(valido);
    componente.registrar();

    http.expectOne(URL).flush({ detalle: 'El username ya existe' }, { status: 409, statusText: 'Conflict' });

    expect(componente.errorServidor()).toBe('El username ya existe');
    expect(componente.enviando()).toBe(false);
  });

  it('limpia el formulario', () => {
    componente.registroForm.setValue(valido);
    componente.errorServidor.set('error previo');

    componente.limpiarFormulario();

    expect(componente.registroForm.getRawValue().username).toBe('');
    expect(componente.errorServidor()).toBe('');
  });
});
