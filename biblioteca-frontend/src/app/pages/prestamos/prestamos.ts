import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Auth } from '../../services/auth/auth';
import { PrestamosService } from '../../services/prestamos/prestamosService';
import { ESTADOS_PRESTAMO, EstadoPrestamo, PrestamoModel } from '../../models/prestamoModel';
import { obtenerMensajeError } from '../../utils/errores';
import { PortadaLibro } from '../../shared/portada-libro/portada-libro';

@Component({
  selector: 'app-prestamos',
  imports: [DatePipe, PortadaLibro],
  templateUrl: './prestamos.html',
})
export class Prestamos implements OnInit {
  private _prestamosService = inject(PrestamosService);
  protected auth = inject(Auth);

  prestamos = signal<PrestamoModel[]>([]);
  cargando = signal(true);
  error = signal('');
  estado = signal<EstadoPrestamo | ''>('ACTIVO');
  busqueda = signal('');
  soloVencidos = signal(false);

  readonly estados = ESTADOS_PRESTAMO;

  prestamosFiltrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    return this.prestamos().filter(
      (p) =>
        (!this.soloVencidos() || p.vencido) &&
        (!texto || p.username.toLowerCase().includes(texto) || p.titulo.toLowerCase().includes(texto)),
    );
  });

  totalVencidos = computed(() => this.prestamos().filter((p) => p.vencido).length);

  ngOnInit(): void {
    this.cargarPrestamos();
  }

  cargarPrestamos(): void {
    this.cargando.set(true);
    this.error.set('');

    this._prestamosService.getPrestamos(this.estado()).subscribe({
      next: (prestamos) => {
        this.prestamos.set(prestamos);
        this.cargando.set(false);
      },
      error: (error) => {
        this.error.set(obtenerMensajeError(error));
        this.cargando.set(false);
      },
    });
  }

  cambiarEstado(estado: string): void {
    this.estado.set(estado as EstadoPrestamo | '');
    this.cargarPrestamos();
  }

  devolver(prestamo: PrestamoModel): void {
    if (!confirm(`¿Registrar la devolución de "${prestamo.titulo}" (${prestamo.username})?`)) {
      return;
    }

    this._prestamosService.devolverPrestamo(prestamo.idprestamo).subscribe({
      next: (respuesta) => {
        alert(respuesta.mensaje);
        this.cargarPrestamos();
      },
      error: (error) => alert(obtenerMensajeError(error)),
    });
  }

  eliminar(prestamo: PrestamoModel): void {
    if (!confirm(`¿Eliminar definitivamente el préstamo #${prestamo.idprestamo}?`)) {
      return;
    }

    this._prestamosService.eliminarPrestamo(prestamo.idprestamo).subscribe({
      next: () => {
        alert('Préstamo eliminado correctamente');
        this.cargarPrestamos();
      },
      error: (error) => alert(obtenerMensajeError(error)),
    });
  }
}
