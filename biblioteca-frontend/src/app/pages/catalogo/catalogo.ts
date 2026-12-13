import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Auth } from '../../services/auth/auth';
import { LibrosService } from '../../services/libros/librosService';
import { GestionLibrosService } from '../../services/gestion/gestionLibrosService';
import { PrestamosService } from '../../services/prestamos/prestamosService';
import { LibroModel, NOMBRES_ORDEN } from '../../models/libroModel';
import { obtenerMensajeError } from '../../utils/errores';
import { PortadaLibro } from '../../shared/portada-libro/portada-libro';

@Component({
  selector: 'app-catalogo',
  imports: [ReactiveFormsModule, RouterLink, PortadaLibro],
  templateUrl: './catalogo.html',
})
export class Catalogo implements OnInit {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _destroyRef = inject(DestroyRef);
  private _librosService = inject(LibrosService);
  private _gestionService = inject(GestionLibrosService);
  private _prestamosService = inject(PrestamosService);
  protected auth = inject(Auth);

  libros = signal<LibroModel[]>([]);
  generos = signal<string[]>([]);
  ordenes = signal<string[]>([]);
  cargando = signal(true);
  error = signal('');
  procesando = signal<number | null>(null);

  readonly nombresOrden = NOMBRES_ORDEN;

  filtroForm = this._fb.nonNullable.group({
    texto: [''],
    genero: [''],
    orden: ['titulo'],
  });

  ngOnInit(): void {
    this._librosService.getGeneros().subscribe((generos) => this.generos.set(generos));
    this._librosService.getOrdenes().subscribe((ordenes) => this.ordenes.set(ordenes));

    this.filtroForm.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe(() => this.cargarLibros());

    this.cargarLibros();
  }

  cargarLibros(): void {
    this.cargando.set(true);
    this.error.set('');

    this._librosService.getLibros(this.filtroForm.getRawValue()).subscribe({
      next: (libros) => {
        this.libros.set(libros);
        this.cargando.set(false);
      },
      error: (error) => {
        this.error.set(obtenerMensajeError(error));
        this.cargando.set(false);
      },
    });
  }

  limpiarFiltros(): void {
    this.filtroForm.setValue({ texto: '', genero: '', orden: 'titulo' });
  }

  solicitarPrestamo(libro: LibroModel): void {
    if (!confirm(`¿Desea solicitar el préstamo de "${libro.titulo}"? El plazo es de 14 días.`)) {
      return;
    }

    this.procesando.set(libro.idlibro);

    this._prestamosService.solicitarPrestamo(libro.idlibro).subscribe({
      next: (prestamo) => {
        this.procesando.set(null);
        const limite = new Date(prestamo.fecha_limite).toLocaleDateString('es-CL');
        alert(`Préstamo registrado. Debe devolver el libro antes del ${limite}.`);
        this.cargarLibros();
      },
      error: (error) => {
        this.procesando.set(null);
        alert(obtenerMensajeError(error));
      },
    });
  }

  editarLibro(id: number): void {
    void this._router.navigate(['/catalogo/editar', id]);
  }

  eliminarLibro(libro: LibroModel): void {
    if (!confirm(`¿Está seguro de eliminar "${libro.titulo}"?`)) {
      return;
    }

    this._gestionService.eliminarLibro(libro.idlibro).subscribe({
      next: () => {
        alert('Libro eliminado correctamente');
        this.cargarLibros();
      },
      error: (error) => alert(obtenerMensajeError(error)),
    });
  }
}
