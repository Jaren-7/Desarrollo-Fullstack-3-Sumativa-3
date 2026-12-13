import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { Auth } from '../services/auth/auth';
import { API_URL } from '../config/api';

const RUTAS_PUBLICAS = [
  '/usuarios/login',
  '/usuarios/registro',
  '/usuarios/recuperar',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(Auth);
  const router = inject(Router);

  const esApi = Object.values(API_URL).some((url) => req.url.startsWith(url));
  const esPublica = RUTAS_PUBLICAS.some((ruta) => req.url.includes(ruta));
  const token = auth.obtenerToken();

  const peticion =
    esApi && !esPublica && token
      ? req.clone({ setHeaders: { Authorization: `Basic ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !esPublica && auth.estaLogueado()) {
        auth.cerrarSesion();
        alert('Su sesión ya no es válida. Inicie sesión nuevamente.');
        void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
