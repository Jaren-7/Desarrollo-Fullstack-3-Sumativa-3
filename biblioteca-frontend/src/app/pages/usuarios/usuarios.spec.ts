import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { Usuarios } from './usuarios';
import { UsuarioModel } from '../../models/usuarioModel';

const API = 'http://localhost:8081/usuarios';

const USUARIOS: UsuarioModel[] = [
  { idusuario: 1, username: 'admin', email: 'admin@biblioteca.cl', nombre: 'Administrador', rol: 'ADMIN', activo: 1, fecha_creacion: '2026-01-01' },
  { idusuario: 2, username: 'bibliotecario', email: 'b@biblioteca.cl', nombre: 'Camila Rojas', rol: 'BIBLIOTECARIO', activo: 1, fecha_creacion: '2026-01-01' },
  { idusuario: 3, username: 'lector1', email: 'lector1@correo.cl', nombre: 'Diego Muñoz', rol: 'LECTOR', activo: 0, fecha_creacion: '2026-01-01' },
];

describe('Usuarios', () => {
  let componente: Usuarios;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    sessionStorage.setItem('sesionBiblioteca', JSON.stringify({ usuario: USUARIOS[0], token: 't' }));
    TestBed.configureTestingModule({
      imports: [Usuarios],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    const fixture = TestBed.createComponent(Usuarios);
    fixture.detectChanges();
    componente = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    vi.spyOn(window, 'alert').mockImplementation(() => undefined);
    http.expectOne(API).flush(USUARIOS);
    fixture.detectChanges();
  });

  afterEach(() => {
    http.verify();
    vi.restoreAllMocks();
  });

  it('carga los usuarios y cuenta por rol', () => {
    expect(componente.usuarios()).toHaveLength(3);
    expect(componente.conteoPorRol()).toEqual([
      { rol: 'ADMIN', total: 1 },
      { rol: 'BIBLIOTECARIO', total: 1 },
      { rol: 'LECTOR', total: 1 },
    ]);
  });

  it('filtra por rol y por texto', () => {
    componente.rolFiltro.set('LECTOR');
    expect(componente.usuariosFiltrados().map((u) => u.username)).toEqual(['lector1']);

    componente.rolFiltro.set('');
    componente.busqueda.set('camila');
    expect(componente.usuariosFiltrados().map((u) => u.username)).toEqual(['bibliotecario']);

    componente.busqueda.set('@correo.cl');
    expect(componente.usuariosFiltrados().map((u) => u.username)).toEqual(['lector1']);
  });

  it('identifica al usuario de la sesión', () => {
    expect(componente.esUsuarioActual(USUARIOS[0])).toBe(true);
    expect(componente.esUsuarioActual(USUARIOS[2])).toBe(false);
  });

  it('navega a la edición', () => {
    componente.editar(USUARIOS[1]);
    expect(router.navigate).toHaveBeenCalledWith(['/usuarios/editar', 2]);
  });

  it('activa o desactiva una cuenta tras confirmar', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    componente.alternarActivo(USUARIOS[2]);
    http.expectNone(`${API}/actualizar`);

    confirmar.mockReturnValue(true);
    componente.alternarActivo(USUARIOS[2]);
    const activar = http.expectOne(`${API}/actualizar`);
    expect(activar.request.body.activo).toBe(1);
    activar.flush({ mensaje: 'ok' });
    http.expectOne(API).flush(USUARIOS);

    componente.alternarActivo(USUARIOS[1]);
    const desactivar = http.expectOne(`${API}/actualizar`);
    expect(desactivar.request.body.activo).toBe(0);
    desactivar.flush({ mensaje: 'No permitido' }, { status: 400, statusText: 'Bad Request' });
    expect(window.alert).toHaveBeenCalledWith('No permitido');
  });

  it('elimina un usuario tras confirmar', () => {
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(false);
    componente.eliminar(USUARIOS[2]);
    http.expectNone(`${API}/eliminar?id=3`);

    confirmar.mockReturnValue(true);
    componente.eliminar(USUARIOS[2]);
    http.expectOne(`${API}/eliminar?id=3`).flush(null);
    expect(window.alert).toHaveBeenCalledWith('Usuario eliminado correctamente');
    http.expectOne(API).flush(USUARIOS.slice(0, 2));
    expect(componente.usuarios()).toHaveLength(2);

    componente.eliminar(USUARIOS[0]);
    http
      .expectOne(`${API}/eliminar?id=1`)
      .flush({ detalle: 'No puede eliminar su propia cuenta' }, { status: 400, statusText: 'Bad Request' });
    expect(window.alert).toHaveBeenCalledWith('No puede eliminar su propia cuenta');
  });

  it('muestra el error al cargar', () => {
    componente.cargarUsuarios();
    http.expectOne(API).flush({ mensaje: 'Acceso denegado' }, { status: 403, statusText: 'Forbidden' });

    expect(componente.error()).toBe('Acceso denegado');
    expect(componente.cargando()).toBe(false);
  });
});
