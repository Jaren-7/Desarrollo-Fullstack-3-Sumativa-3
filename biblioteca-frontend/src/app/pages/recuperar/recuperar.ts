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
  selector: 'app-recuperar',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './recuperar.html',
})
export class Recuperar {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _usuariosService = inject(UsuariosService);

  enviando = signal(false);
  errorServidor = signal('');
  usernameVerificado = signal('');
  readonly mensajePassword = MENSAJE_PASSWORD;

  emailForm = this._fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  passwordForm = this._fb.nonNullable.group(
    {
      nuevaPassword: ['', [Validators.required, ...VALIDADORES_PASSWORD]],
      confirmPassword: ['', Validators.required],
    },
    { validators: passwordsIgualesValidator('nuevaPassword', 'confirmPassword') },
  );

  emailInvalido(): boolean {
    const control = this.emailForm.controls.email;
    return control.invalid && control.touched;
  }

  campoInvalido(campo: string): boolean {
    const control = this.passwordForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  passwordsDistintas(): boolean {
    return (
      this.passwordForm.hasError('passwordsDistintas') &&
      this.passwordForm.controls.confirmPassword.touched
    );
  }

  verificarEmail(): void {
    this.errorServidor.set('');

    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    this._usuariosService.verificarEmail(this.emailForm.getRawValue().email.trim()).subscribe({
      next: (respuesta) => {
        this.enviando.set(false);
        this.usernameVerificado.set(respuesta.username);
        this.emailForm.disable();
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error));
      },
    });
  }

  restablecer(): void {
    this.errorServidor.set('');

    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const email = this.emailForm.getRawValue().email.trim();
    const { nuevaPassword } = this.passwordForm.getRawValue();
    this.enviando.set(true);

    this._usuariosService.restablecerPassword(email, nuevaPassword).subscribe({
      next: (respuesta) => {
        this.enviando.set(false);
        alert(respuesta.mensaje);
        void this._router.navigate(['/login']);
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error));
      },
    });
  }

  cambiarEmail(): void {
    this.usernameVerificado.set('');
    this.errorServidor.set('');
    this.emailForm.enable();
    this.passwordForm.reset();
  }
}
