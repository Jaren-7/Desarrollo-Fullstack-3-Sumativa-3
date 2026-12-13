import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuariosService } from '../../services/usuarios/usuariosService';
import {
  MENSAJE_PASSWORD,
  VALIDADORES_PASSWORD,
  passwordsIgualesValidator,
} from '../../validators/password-validator';
import { obtenerMensajeError } from '../../utils/errores';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
})
export class Registro {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _usuariosService = inject(UsuariosService);

  enviando = signal(false);
  errorServidor = signal('');
  readonly mensajePassword = MENSAJE_PASSWORD;

  registroForm = this._fb.nonNullable.group(
    {
      nombre: ['', [Validators.required, Validators.maxLength(100)]],
      username: ['', [Validators.required, Validators.minLength(4), Validators.maxLength(20)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
      password: ['', [Validators.required, ...VALIDADORES_PASSWORD]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsIgualesValidator('password', 'confirmPassword') },
  );

  campoInvalido(campo: string): boolean {
    const control = this.registroForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  passwordsDistintas(): boolean {
    return (
      this.registroForm.hasError('passwordsDistintas') &&
      this.registroForm.controls.confirmPassword.touched
    );
  }

  registrar(): void {
    this.errorServidor.set('');

    if (this.registroForm.invalid) {
      this.registroForm.markAllAsTouched();
      return;
    }

    const { nombre, username, email, password } = this.registroForm.getRawValue();
    this.enviando.set(true);

    this._usuariosService
      .registrar({ nombre: nombre.trim(), username: username.trim(), email: email.trim(), password })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          alert('Cuenta creada correctamente. Ya puede iniciar sesión.');
          void this._router.navigate(['/login']);
        },
        error: (error) => {
          this.enviando.set(false);
          this.errorServidor.set(obtenerMensajeError(error));
        },
      });
  }

  limpiarFormulario(): void {
    this.registroForm.reset();
    this.errorServidor.set('');
  }
}
