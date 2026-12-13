import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { ModificarPerfil } from './modificar-perfil';
import { Auth } from '../../services/auth/auth';
import { UsuarioModel } from '../../models/usuarioModel';

const API = 'http://localhost:8081/usuarios/perfil';

const PERFIL: UsuarioModel = {
  idusuario: 3,
  username: 'lector1',
  email: 'lector1@correo.cl',
  nombre: 'Diego Muñoz',
  rol: 'LECTOR',
  activo: 1,
  fecha_creacion: '2026-01-01T10:00:00',
};

describe('ModificarPerfil', () => {
  let componente: ModificarPerfil;
  let http: HttpTestingController;
  let auth: Auth;

  beforeEach(() => {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: PERFIL, token: 't' }));
    TestBed.configureTestingModule({
      imports: [ModificarPerfil],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(ModificarPerfil);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(Auth);
  });

  afterEach(() => http.verify());

  it('carga el perfil en el formulario', () => {
    http.expectOne(API).flush(PERFIL);

    expect(componente.perfil()?.username).toBe('lector1');
    expect(componente.perfilForm.getRawValue().nombre).toBe('Diego Muñoz');
    expect(componente.cargando()).toBe(false);
  });

  it('muestra un error si no puede cargar el perfil', () => {
    http.expectOne(API).flush({ mensaje: 'No autorizado' }, { status: 403, statusText: 'Forbidden' });

    expect(componente.errorServidor()).toBe('No autorizado');
    expect(componente.cargando()).toBe(false);
  });

  it('exige los campos de contraseña solo al activar el cambio', () => {
    http.expectOne(API).flush(PERFIL);

    componente.alternarCambioPassword(true);
    expect(componente.perfilForm.invalid).toBe(true);

    componente.perfilForm.patchValue({ passwordActual: 'Lector123', nuevaPassword: 'Nueva2026', confirmPassword: 'Otra2026' });
    componente.perfilForm.controls.confirmPassword.markAsTouched();
    expect(componente.passwordsDistintas()).toBe(true);

    componente.alternarCambioPassword(false);
    expect(componente.perfilForm.valid).toBe(true);
    expect(componente.passwordsDistintas()).toBe(false);
  });

  it('no envía datos inválidos', () => {
    http.expectOne(API).flush(PERFIL);
    componente.perfilForm.patchValue({ email: 'malo' });

    componente.guardar();

    http.expectNone({ method: 'PUT', url: API });
    expect(componente.campoInvalido('email')).toBe(true);
  });

  it('actualiza nombre y correo sin cambiar contraseña', () => {
    http.expectOne(API).flush(PERFIL);
    vi.spyOn(auth, 'actualizarUsuario');
    componente.perfilForm.patchValue({ nombre: ' Diego M. ' });

    componente.guardar();

    const req = http.expectOne({ method: 'PUT', url: API });
    expect(req.request.body).toEqual({ nombre: 'Diego M.', email: 'lector1@correo.cl' });
    req.flush({ ...PERFIL, nombre: 'Diego M.' });

    expect(componente.mensajeExito()).toBe('Perfil actualizado correctamente');
    expect(auth.actualizarUsuario).toHaveBeenCalledWith({ ...PERFIL, nombre: 'Diego M.' }, undefined);
  });

  it('envía el cambio de contraseña y actualiza el token', () => {
    http.expectOne(API).flush(PERFIL);
    componente.alternarCambioPassword(true);
    componente.perfilForm.patchValue({ passwordActual: 'Lector123', nuevaPassword: 'Nueva2026', confirmPassword: 'Nueva2026' });

    componente.guardar();

    const req = http.expectOne({ method: 'PUT', url: API });
    expect(req.request.body.nuevaPassword).toBe('Nueva2026');
    req.flush(PERFIL);

    expect(auth.obtenerToken()).toBe(btoa('lector1:Nueva2026'));
    expect(componente.cambiarPassword()).toBe(false);
  });

  it('muestra el error si la contraseña actual es incorrecta', () => {
    http.expectOne(API).flush(PERFIL);
    componente.guardar();

    http
      .expectOne({ method: 'PUT', url: API })
      .flush({ detalle: 'Contraseña actual incorrecta' }, { status: 400, statusText: 'Bad Request' });

    expect(componente.errorServidor()).toBe('Contraseña actual incorrecta');
    expect(componente.enviando()).toBe(false);
  });
});
