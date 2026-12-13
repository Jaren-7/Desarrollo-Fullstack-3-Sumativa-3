import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth/auth';
import { obtenerMensajeError } from '../../utils/errores';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
})
export class Login {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _auth = inject(Auth);

  enviando = signal(false);
  errorServidor = signal('');

  loginForm = this._fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  campoInvalido(campo: 'username' | 'password'): boolean {
    const control = this.loginForm.controls[campo];
    return control.invalid && control.touched;
  }

  login(): void {
    this.errorServidor.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { username, password } = this.loginForm.getRawValue();
    this.enviando.set(true);

    this._auth.iniciarSesion(username.trim(), password).subscribe({
      next: () => {
        this.enviando.set(false);
        void this._router.navigate(['/catalogo']);
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error, 'Usuario o contraseña incorrectos'));
      },
    });
  }
}
