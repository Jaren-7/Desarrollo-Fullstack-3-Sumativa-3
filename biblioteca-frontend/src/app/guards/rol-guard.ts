import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '../services/auth/auth';
import { Rol } from '../models/usuarioModel';

export const rolGuard: CanActivateFn = (route) => {
  const auth = inject(Auth);
  const router = inject(Router);
  const roles = (route.data['roles'] ?? []) as Rol[];

  if (auth.tieneRol(roles)) {
    return true;
  }

  alert('No tiene permisos para acceder a esta sección.');
  return router.createUrlTree(['/catalogo']);
};
