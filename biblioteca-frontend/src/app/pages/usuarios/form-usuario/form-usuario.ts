import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { Auth } from '../../../services/auth/auth';
import { UsuariosService } from '../../../services/usuarios/usuariosService';
import { ROLES, Rol } from '../../../models/usuarioModel';
import { MENSAJE_PASSWORD, VALIDADORES_PASSWORD } from '../../../validators/password-validator';
import { obtenerMensajeError } from '../../../utils/errores';

@Component({
  selector: 'app-form-usuario',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './form-usuario.html',
})
export class FormUsuario implements OnInit {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _auth = inject(Auth);
  private _usuariosService = inject(UsuariosService);

  id = input<string>();

  modoEdicion = signal(false);
  cargando = signal(false);
  enviando = signal(false);
  errorServidor = signal('');
  esUsuarioActual = signal(false);

  readonly roles = ROLES;
  readonly mensajePassword = MENSAJE_PASSWORD;

  usuarioForm = this._fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(20)]],
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    rol: ['LECTOR' as Rol, Validators.required],
    activo: [true],
    password: ['', [Validators.required, ...VALIDADORES_PASSWORD]],
  });

  ngOnInit(): void {
    const id = Number(this.id());
    if (id) {
      this.modoEdicion.set(true);
      this.usuarioForm.controls.username.disable();
      this.usuarioForm.controls.password.setValidators(VALIDADORES_PASSWORD);
      this.usuarioForm.controls.password.updateValueAndValidity();
      this.cargarUsuario(id);
    }
  }

  cargarUsuario(id: number): void {
    this.cargando.set(true);

    this._usuariosService.getUsuarios().subscribe({
      next: (usuarios) => {
        const usuario = usuarios.find((u) => u.idusuario === id);
        if (!usuario) {
          alert('Usuario no encontrado');
          void this._router.navigate(['/usuarios']);
          return;
        }
        this.esUsuarioActual.set(usuario.idusuario === this._auth.usuario()?.idusuario);
        this.usuarioForm.patchValue({
          username: usuario.username,
          nombre: usuario.nombre,
          email: usuario.email,
          rol: usuario.rol,
          activo: usuario.activo === 1,
        });
        if (this.esUsuarioActual()) {
          this.usuarioForm.controls.rol.disable();
          this.usuarioForm.controls.activo.disable();
        }
        this.cargando.set(false);
      },
      error: (error) => {
        alert(obtenerMensajeError(error));
        void this._router.navigate(['/usuarios']);
      },
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.usuarioForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  guardar(): void {
    this.errorServidor.set('');

    if (this.usuarioForm.invalid) {
      this.usuarioForm.markAllAsTouched();
      return;
    }

    const valores = this.usuarioForm.getRawValue();
    const datos = {
      nombre: valores.nombre.trim(),
      email: valores.email.trim(),
      rol: valores.rol,
      activo: valores.activo ? 1 : 0,
    };

    this.enviando.set(true);

    const peticion: Observable<unknown> = this.modoEdicion()
      ? this._usuariosService.actualizarUsuario({
          ...datos,
          idusuario: Number(this.id()),
          password: valores.password || undefined,
        })
      : this._usuariosService.crearUsuario({
          ...datos,
          username: valores.username.trim(),
          password: valores.password,
        });

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        alert(this.modoEdicion() ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
        void this._router.navigate(['/usuarios']);
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error));
      },
    });
  }
}
