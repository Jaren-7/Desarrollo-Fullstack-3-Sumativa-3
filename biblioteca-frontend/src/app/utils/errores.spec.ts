import { HttpErrorResponse } from '@angular/common/http';
import { obtenerMensajeError } from './errores';

describe('obtenerMensajeError', () => {
  it('avisa cuando no hay conexión con el servidor', () => {
    const error = new HttpErrorResponse({ status: 0 });
    expect(obtenerMensajeError(error)).toContain('No fue posible conectar');
  });

  it('prioriza el detalle enviado por la API', () => {
    const error = new HttpErrorResponse({ status: 400, error: { mensaje: 'Error', detalle: 'Stock insuficiente' } });
    expect(obtenerMensajeError(error)).toBe('Stock insuficiente');
  });

  it('usa el mensaje si no viene detalle', () => {
    const error = new HttpErrorResponse({ status: 403, error: { mensaje: 'Acceso denegado' } });
    expect(obtenerMensajeError(error)).toBe('Acceso denegado');
  });

  it('retorna el texto por defecto para errores desconocidos', () => {
    expect(obtenerMensajeError(new Error('x'))).toBe('Ocurrió un error inesperado');
    expect(obtenerMensajeError(new HttpErrorResponse({ status: 500 }), 'Falló')).toBe('Falló');
  });
});
