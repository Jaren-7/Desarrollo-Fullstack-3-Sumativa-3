import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PrestamosService } from '../../services/prestamos/prestamosService';
import { PrestamoModel } from '../../models/prestamoModel';
import { obtenerMensajeError } from '../../utils/errores';
import { PortadaLibro } from '../../shared/portada-libro/portada-libro';

const MAXIMO_ACTIVOS = 3;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

@Component({
  selector: 'app-mis-prestamos',
  imports: [DatePipe, RouterLink, PortadaLibro],
  templateUrl: './mis-prestamos.html',
})
export class MisPrestamos implements OnInit {
  private _prestamosService = inject(PrestamosService);

  prestamos = signal<PrestamoModel[]>([]);
  cargando = signal(true);
  error = signal('');

  readonly maximoActivos = MAXIMO_ACTIVOS;

  activos = computed(() => this.prestamos().filter((p) => p.estado === 'ACTIVO'));
  historial = computed(() => this.prestamos().filter((p) => p.estado === 'DEVUELTO'));
  vencidos = computed(() => this.activos().filter((p) => p.vencido).length);

  ngOnInit(): void {
    this._prestamosService.getMisPrestamos().subscribe({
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

  diasRestantes(prestamo: PrestamoModel): number {
    const limite = new Date(prestamo.fecha_limite);
    limite.setHours(0, 0, 0, 0);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return Math.round((limite.getTime() - hoy.getTime()) / MS_POR_DIA);
  }
}
