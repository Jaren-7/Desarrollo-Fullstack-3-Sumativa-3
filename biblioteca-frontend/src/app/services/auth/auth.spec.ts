import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Auth } from './auth';
import { UsuarioModel } from '../../models/usuarioModel';

const ADMIN: UsuarioModel = {
  idusuario: 1,
  username: 'admin',
  email: 'admin@biblioteca.cl',
  nombre: 'Administrador',
  rol: 'ADMIN',
  activo: 1,
  fecha_creacion: '2026-01-01',
};

describe('Auth', () => {
  let auth: Auth;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(Auth);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('parte sin sesión', () => {
    expect(auth.estaLogueado()).toBe(false);
    expect(auth.rol()).toBeNull();
    expect(auth.obtenerToken()).toBeNull();
    expect(auth.tieneRol(['ADMIN'])).toBe(false);
  });

  it('inicia sesión y guarda el token Basic', () => {
    auth.iniciarSesion('admin', 'Admin123').subscribe();

    const req = http.expectOne('http://localhost:8081/usuarios/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'admin', password: 'Admin123' });
    req.flush(ADMIN);

    expect(auth.estaLogueado()).toBe(true);
    expect(auth.obtenerToken()).toBe(btoa('admin:Admin123'));
    expect(auth.esAdmin()).toBe(true);
    expect(auth.esPersonal()).toBe(true);
    expect(auth.tieneRol(['ADMIN', 'BIBLIOTECARIO'])).toBe(true);
    expect(sessionStorage.getItem('sesionBiblioteca')).toContain('admin');
  });

  it('no guarda sesión si las credenciales son rechazadas', () => {
    auth.iniciarSesion('admin', 'mala').subscribe({ error: () => undefined });
    http.expectOne('http://localhost:8081/usuarios/login').flush({}, { status: 401, statusText: 'Unauthorized' });

    expect(auth.estaLogueado()).toBe(false);
  });

  it('un lector no es personal ni admin', () => {
    auth.iniciarSesion('lector1', 'Lector123').subscribe();
    http.expectOne('http://localhost:8081/usuarios/login').flush({ ...ADMIN, username: 'lector1', rol: 'LECTOR' });

    expect(auth.esAdmin()).toBe(false);
    expect(auth.esPersonal()).toBe(false);
    expect(auth.tieneRol(['ADMIN'])).toBe(false);
  });

  it('cierra la sesión', () => {
    auth.iniciarSesion('admin', 'Admin123').subscribe();
    http.expectOne('http://localhost:8081/usuarios/login').flush(ADMIN);

    auth.cerrarSesion();

    expect(auth.estaLogueado()).toBe(false);
    expect(sessionStorage.getItem('sesionBiblioteca')).toBeNull();
  });

  it('actualiza los datos del usuario y el token al cambiar contraseña', () => {
    auth.iniciarSesion('admin', 'Admin123').subscribe();
    http.expectOne('http://localhost:8081/usuarios/login').flush(ADMIN);

    auth.actualizarUsuario({ ...ADMIN, nombre: 'Nuevo nombre' });
    expect(auth.usuario()?.nombre).toBe('Nuevo nombre');
    expect(auth.obtenerToken()).toBe(btoa('admin:Admin123'));

    auth.actualizarUsuario(ADMIN, 'Clave456');
    expect(auth.obtenerToken()).toBe(btoa('admin:Clave456'));
  });

  it('ignora actualizarUsuario si no hay sesión', () => {
    auth.actualizarUsuario(ADMIN);
    expect(auth.estaLogueado()).toBe(false);
  });

  it('recupera la sesión guardada y descarta una sesión corrupta', () => {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: ADMIN, token: 'abc' }));
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    expect(TestBed.inject(Auth).obtenerToken()).toBe('abc');

    sessionStorage.setItem('sesionBiblioteca', '{no es json');
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    expect(TestBed.inject(Auth).estaLogueado()).toBe(false);

    http = TestBed.inject(HttpTestingController);
  });
});
