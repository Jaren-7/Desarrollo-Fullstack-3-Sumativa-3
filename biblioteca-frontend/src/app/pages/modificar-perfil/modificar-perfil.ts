import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Auth } from '../../services/auth/auth';
import { UsuariosService } from '../../services/usuarios/usuariosService';
import { PerfilRequest, UsuarioModel } from '../../models/usuarioModel';
import {
  MENSAJE_PASSWORD,
  VALIDADORES_PASSWORD,
  passwordsIgualesValidator,
} from '../../validators/password-validator';
import { obtenerMensajeError } from '../../utils/errores';

@Component({
  selector: 'app-modificar-perfil',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './modificar-perfil.html',
})
export class ModificarPerfil implements OnInit {
  private _fb = inject(FormBuilder);
  private _auth = inject(Auth);
  private _usuariosService = inject(UsuariosService);

  perfil = signal<UsuarioModel | null>(null);
  cargando = signal(true);
  enviando = signal(false);
  errorServidor = signal('');
  mensajeExito = signal('');
  cambiarPassword = signal(false);
  readonly mensajePassword = MENSAJE_PASSWORD;

  perfilForm = this._fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      passwordActual: [''],
      nuevaPassword: [''],
      confirmPassword: [''],
    },
    { validators: passwordsIgualesValidator('nuevaPassword', 'confirmPassword') },
  );

  ngOnInit(): void {
    this._usuariosService.getPerfil().subscribe({
      next: (usuario) => {
        this.perfil.set(usuario);
        this.perfilForm.patchValue({ nombre: usuario.nombre, email: usuario.email });
        this.cargando.set(false);
      },
      error: (error) => {
        this.errorServidor.set(obtenerMensajeError(error));
        this.cargando.set(false);
      },
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.perfilForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  passwordsDistintas(): boolean {
    return (
      this.cambiarPassword() &&
      this.perfilForm.hasError('passwordsDistintas') &&
      this.perfilForm.controls.confirmPassword.touched
    );
  }

  alternarCambioPassword(activar: boolean): void {
    this.cambiarPassword.set(activar);
    const { passwordActual, nuevaPassword, confirmPassword } = this.perfilForm.controls;

    if (activar) {
      passwordActual.setValidators(Validators.required);
      nuevaPassword.setValidators([Validators.required, ...VALIDADORES_PASSWORD]);
      confirmPassword.setValidators(Validators.required);
    } else {
      [passwordActual, nuevaPassword, confirmPassword].forEach((control) => {
        control.clearValidators();
        control.reset();
      });
    }

    [passwordActual, nuevaPassword, confirmPassword].forEach((control) =>
      control.updateValueAndValidity(),
    );
  }

  guardar(): void {
    this.errorServidor.set('');
    this.mensajeExito.set('');

    if (this.perfilForm.invalid) {
      this.perfilForm.markAllAsTouched();
      return;
    }

    const valores = this.perfilForm.getRawValue();
    const request: PerfilRequest = {
      nombre: valores.nombre.trim(),
      email: valores.email.trim(),
    };

    if (this.cambiarPassword()) {
      request.passwordActual = valores.passwordActual;
      request.nuevaPassword = valores.nuevaPassword;
    }

    this.enviando.set(true);

    this._usuariosService.actualizarPerfil(request).subscribe({
      next: (usuario) => {
        this.enviando.set(false);
        this.perfil.set(usuario);
        this._auth.actualizarUsuario(usuario, request.nuevaPassword);
        this.alternarCambioPassword(false);
        this.mensajeExito.set('Perfil actualizado correctamente');
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error));
      },
    });
  }
}
