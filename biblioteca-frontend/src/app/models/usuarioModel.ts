export type Rol = 'ADMIN' | 'BIBLIOTECARIO' | 'LECTOR';

export const ROLES: Rol[] = ['ADMIN', 'BIBLIOTECARIO', 'LECTOR'];

export interface UsuarioModel {
  idusuario: number;
  username: string;
  email: string;
  nombre: string;
  rol: Rol;
  activo: number;
  fecha_creacion: string;
}

export interface SesionModel {
  usuario: UsuarioModel;
  token: string;
}

export interface RegistroRequest {
  username: string;
  password: string;
  nombre: string;
  email: string;
}

export interface UsuarioCreateRequest extends RegistroRequest {
  rol: Rol;
  activo: number;
}

export interface UsuarioUpdateRequest {
  idusuario: number;
  nombre: string;
  email: string;
  rol: Rol;
  activo: number;
  password?: string;
}

export interface PerfilRequest {
  nombre: string;
  email: string;
  passwordActual?: string;
  nuevaPassword?: string;
}

export interface RecuperacionResponse {
  mensaje: string;
  username: string;
}

export interface MensajeResponse {
  mensaje: string;
}
