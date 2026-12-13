import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { FormUsuario } from './form-usuario';
import { UsuarioModel } from '../../../models/usuarioModel';

const API = 'http://localhost:8081/usuarios';

const USUARIOS: UsuarioModel[] = [
  { idusuario: 1, username: 'admin', email: 'admin@biblioteca.cl', nombre: 'Administrador', rol: 'ADMIN', activo: 1, fecha_creacion: '2026-01-01' },
  { idusuario: 3, username: 'lector1', email: 'lector1@correo.cl', nombre: 'Diego Muñoz', rol: 'LECTOR', activo: 0, fecha_creacion: '2026-01-01' },
];

describe('FormUsuario', () => {
  let fixture: ComponentFixture<FormUsuario>;
  let componente: FormUsuario;
  let http: HttpTestingController;
  let router: Router;

  function crear(id?: string): void {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: USUARIOS[0], token: 't' }));
    TestBed.configureTestingModule({
      imports: [FormUsuario],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    fixture = TestBed.createComponent(FormUsuario);
    componente = fixture.componentInstance;
    if (id) {
      fixture.componentRef.setInput('id', id);
    }
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    fixture.detectChanges();
  }

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('en modo creación exige contraseña segura', () => {
    crear();
    componente.usuarioForm.patchValue({ username: 'nuevo', nombre: 'Nuevo', email: 'n@correo.cl', password: 'debil' });

    componente.guardar();

    http.expectNone(`${API}/crear`);
    expect(componente.campoInvalido('password')).toBe(true);
    expect(componente.campoInvalido('nombre')).toBe(false);
  });

  it('crea un usuario con el rol elegido', () => {
    crear();
    componente.usuarioForm.setValue({
      username: ' nuevo ',
      nombre: ' Nuevo Lector ',
      email: 'n@correo.cl',
      rol: 'BIBLIOTECARIO',
      activo: true,
      password: 'Clave2026',
    });

    componente.guardar();

    const req = http.expectOne(`${API}/crear`);
    expect(req.request.body).toEqual({
      nombre: 'Nuevo Lector',
      email: 'n@correo.cl',
      rol: 'BIBLIOTECARIO',
      activo: 1,
      username: 'nuevo',
      password: 'Clave2026',
    });
    req.flush({});

    expect(window.alert).toHaveBeenCalledWith('Usuario creado correctamente');
    expect(router.navigate).toHaveBeenCalledWith(['/usuarios']);
  });

  it('muestra el error del servidor al crear', () => {
    crear();
    componente.usuarioForm.patchValue({ username: 'admin', nombre: 'A', email: 'a@a.cl', password: 'Clave2026' });

    componente.guardar();
    http.expectOne(`${API}/crear`).flush({ detalle: 'El username ya existe' }, { status: 409, statusText: 'Conflict' });

    expect(componente.errorServidor()).toBe('El username ya existe');
  });

  it('en edición carga el usuario y permite dejar la contraseña vacía', () => {
    crear('3');
    http.expectOne(API).flush(USUARIOS);

    expect(componente.modoEdicion()).toBe(true);
    expect(componente.usuarioForm.controls.username.disabled).toBe(true);
    expect(componente.usuarioForm.getRawValue().activo).toBe(false);
    expect(componente.esUsuarioActual()).toBe(false);

    componente.guardar();

    const req = http.expectOne(`${API}/actualizar`);
    expect(req.request.body.idusuario).toBe(3);
    expect(req.request.body.password).toBeUndefined();
    expect(req.request.body.activo).toBe(0);
    req.flush({ mensaje: 'ok' });

    expect(window.alert).toHaveBeenCalledWith('Usuario actualizado correctamente');
  });

  it('impide que el admin cambie su propio rol o estado', () => {
    crear('1');
    http.expectOne(API).flush(USUARIOS);

    expect(componente.esUsuarioActual()).toBe(true);
    expect(componente.usuarioForm.controls.rol.disabled).toBe(true);
    expect(componente.usuarioForm.controls.activo.disabled).toBe(true);
  });

  it('vuelve al listado si el usuario no existe', () => {
    crear('50');
    http.expectOne(API).flush(USUARIOS);

    expect(window.alert).toHaveBeenCalledWith('Usuario no encontrado');
    expect(router.navigate).toHaveBeenCalledWith(['/usuarios']);
  });

  it('informa el error al cargar el usuario', () => {
    crear('3');
    http.expectOne(API).flush({ mensaje: 'Acceso denegado' }, { status: 403, statusText: 'Forbidden' });

    expect(window.alert).toHaveBeenCalledWith('Acceso denegado');
    expect(router.navigate).toHaveBeenCalledWith(['/usuarios']);
  });
});
