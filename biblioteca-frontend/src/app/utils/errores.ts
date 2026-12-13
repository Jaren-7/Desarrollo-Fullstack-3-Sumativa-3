import { HttpErrorResponse } from '@angular/common/http';

export function obtenerMensajeError(error: unknown, porDefecto = 'Ocurrió un error inesperado'): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 0) {
      return 'No fue posible conectar con el servidor. Verifique que los microservicios estén en ejecución.';
    }
    const cuerpo = error.error;
    if (cuerpo?.detalle) {
      return cuerpo.detalle;
    }
    if (cuerpo?.mensaje) {
      return cuerpo.mensaje;
    }
  }
  return porDefecto;
}
