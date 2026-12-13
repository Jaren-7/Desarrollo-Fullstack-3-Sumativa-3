import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth/auth';
import { UsuariosService } from '../../services/usuarios/usuariosService';
import { ROLES, Rol, UsuarioModel } from '../../models/usuarioModel';
import { obtenerMensajeError } from '../../utils/errores';

@Component({
  selector: 'app-usuarios',
  imports: [DatePipe, RouterLink],
  templateUrl: './usuarios.html',
})
export class Usuarios implements OnInit {
  private _router = inject(Router);
  private _usuariosService = inject(UsuariosService);
  protected auth = inject(Auth);

  usuarios = signal<UsuarioModel[]>([]);
  cargando = signal(true);
  error = signal('');
  busqueda = signal('');
  rolFiltro = signal<Rol | ''>('');

  readonly roles = ROLES;

  usuariosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.usuarios().filter(
      (u) =>
        (!this.rolFiltro() || u.rol === this.rolFiltro()) &&
        (!texto ||
          u.username.toLowerCase().includes(texto) ||
          u.nombre.toLowerCase().includes(texto) ||
          u.email.toLowerCase().includes(texto)),
    );
  });

  conteoPorRol = computed(() =>
    this.roles.map((rol) => ({ rol, total: this.usuarios().filter((u) => u.rol === rol).length })),
  );

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this._usuariosService.getUsuarios().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (error) => {
        this.error.set(obtenerMensajeError(error));
        this.cargando.set(false);
      },
    });
  }

  esUsuarioActual(usuario: UsuarioModel): boolean {
    return usuario.idusuario === this.auth.usuario()?.idusuario;
  }

  editar(usuario: UsuarioModel): void {
    void this._router.navigate(['/usuarios/editar', usuario.idusuario]);
  }

  alternarActivo(usuario: UsuarioModel): void {
    const activo = usuario.activo === 1 ? 0 : 1;
    const accion = activo ? 'activar' : 'desactivar';

    if (!confirm(`¿Desea ${accion} la cuenta de ${usuario.username}?`)) {
      return;
    }

    this._usuariosService
      .actualizarUsuario({
        idusuario: usuario.idusuario,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        activo,
      })
      .subscribe({
        next: () => this.cargarUsuarios(),
        error: (error) => alert(obtenerMensajeError(error)),
      });
  }

  eliminar(usuario: UsuarioModel): void {
    if (!confirm(`¿Está seguro de eliminar al usuario ${usuario.username}? Esta acción no se puede deshacer.`)) {
      return;
    }

    this._usuariosService.eliminarUsuario(usuario.idusuario).subscribe({
      next: () => {
        alert('Usuario eliminado correctamente');
        this.cargarUsuarios();
      },
      error: (error) => alert(obtenerMensajeError(error)),
    });
  }
}
