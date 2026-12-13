import { Routes } from '@angular/router';
import { Navbar } from './layout/navbar/navbar';
import { Login } from './pages/login/login';
import { Registro } from './pages/registro/registro';
import { Recuperar } from './pages/recuperar/recuperar';
import { Catalogo } from './pages/catalogo/catalogo';
import { FormLibro } from './pages/catalogo/form-libro/form-libro';
import { MisPrestamos } from './pages/mis-prestamos/mis-prestamos';
import { Prestamos } from './pages/prestamos/prestamos';
import { Usuarios } from './pages/usuarios/usuarios';
import { FormUsuario } from './pages/usuarios/form-usuario/form-usuario';
import { ModificarPerfil } from './pages/modificar-perfil/modificar-perfil';

import { authGuard, invitadoGuard } from './guards/auth-guard';
import { rolGuard } from './guards/rol-guard';

const PERSONAL = ['ADMIN', 'BIBLIOTECARIO'];

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'catalogo',
    pathMatch: 'full',
  },
  {
    path: 'login',
    component: Login,
    canActivate: [invitadoGuard],
  },
  {
    path: 'registro',
    component: Registro,
    canActivate: [invitadoGuard],
  },
  {
    path: 'recuperar',
    component: Recuperar,
    canActivate: [invitadoGuard],
  },
  {
    path: '',
    component: Navbar,
    canActivate: [authGuard],
    children: [
      {
        path: 'catalogo',
        component: Catalogo,
      },
      {
        path: 'catalogo/nuevo',
        component: FormLibro,
        canActivate: [rolGuard],
        data: { roles: PERSONAL },
      },
      {
        path: 'catalogo/editar/:id',
        component: FormLibro,
        canActivate: [rolGuard],
        data: { roles: PERSONAL },
      },
      {
        path: 'mis-prestamos',
        component: MisPrestamos,
      },
      {
        path: 'prestamos',
        component: Prestamos,
        canActivate: [rolGuard],
        data: { roles: PERSONAL },
      },
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [rolGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'usuarios/nuevo',
        component: FormUsuario,
        canActivate: [rolGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'usuarios/editar/:id',
        component: FormUsuario,
        canActivate: [rolGuard],
        data: { roles: ['ADMIN'] },
      },
      {
        path: 'perfil',
        component: ModificarPerfil,
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'catalogo',
  },
];
