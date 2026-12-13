import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsuariosService } from './usuariosService';

const API = 'http://localhost:8081/usuarios';

describe('UsuariosService', () => {
  let servicio: UsuariosService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(UsuariosService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('registra un usuario', () => {
    const datos = { username: 'nuevo', password: 'Clave123', nombre: 'Nuevo', email: 'n@correo.cl' };
    servicio.registrar(datos).subscribe();

    const req = http.expectOne(`${API}/registro`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(datos);
  });

  it('verifica el email y restablece la contraseña', () => {
    servicio.verificarEmail('a@b.cl').subscribe((r) => expect(r.username).toBe('lector1'));
    http.expectOne(`${API}/recuperar`).flush({ mensaje: 'ok', username: 'lector1' });

    servicio.restablecerPassword('a@b.cl', 'Clave123').subscribe();
    const req = http.expectOne(`${API}/recuperar/restablecer`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ email: 'a@b.cl', nuevaPassword: 'Clave123' });
  });

  it('consulta y actualiza el perfil', () => {
    servicio.getPerfil().subscribe();
    expect(http.expectOne(`${API}/perfil`).request.method).toBe('GET');

    servicio.actualizarPerfil({ nombre: 'X', email: 'x@x.cl' }).subscribe();
    expect(http.expectOne(`${API}/perfil`).request.method).toBe('PUT');
  });

  it('administra usuarios', () => {
    servicio.getUsuarios().subscribe();
    expect(http.expectOne(API).request.method).toBe('GET');

    servicio
      .crearUsuario({ username: 'b', password: 'Clave123', nombre: 'B', email: 'b@b.cl', rol: 'BIBLIOTECARIO', activo: 1 })
      .subscribe();
    expect(http.expectOne(`${API}/crear`).request.method).toBe('POST');

    servicio.actualizarUsuario({ idusuario: 2, nombre: 'B', email: 'b@b.cl', rol: 'LECTOR', activo: 0 }).subscribe();
    expect(http.expectOne(`${API}/actualizar`).request.method).toBe('PUT');

    servicio.eliminarUsuario(2).subscribe();
    expect(http.expectOne(`${API}/eliminar?id=2`).request.method).toBe('DELETE');
  });
});
