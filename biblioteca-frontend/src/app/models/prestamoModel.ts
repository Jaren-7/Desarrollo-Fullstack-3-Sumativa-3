export type EstadoPrestamo = 'ACTIVO' | 'DEVUELTO';

export const ESTADOS_PRESTAMO: EstadoPrestamo[] = ['ACTIVO', 'DEVUELTO'];

export interface PrestamoModel {
  idprestamo: number;
  idlibro: number;
  titulo: string;
  autor: string;
  username: string;
  fecha_prestamo: string;
  fecha_limite: string;
  fecha_devolucion: string | null;
  estado: EstadoPrestamo;
  vencido: boolean;
}
