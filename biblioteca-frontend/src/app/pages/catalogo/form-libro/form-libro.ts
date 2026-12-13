import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { LibrosService } from '../../../services/libros/librosService';
import { GestionLibrosService } from '../../../services/gestion/gestionLibrosService';
import { LibroRequest } from '../../../models/libroModel';
import { obtenerMensajeError } from '../../../utils/errores';
import { PortadaLibro } from '../../../shared/portada-libro/portada-libro';

@Component({
  selector: 'app-form-libro',
  imports: [ReactiveFormsModule, RouterLink, PortadaLibro],
  templateUrl: './form-libro.html',
})
export class FormLibro implements OnInit {
  private _fb = inject(FormBuilder);
  private _router = inject(Router);
  private _librosService = inject(LibrosService);
  private _gestionService = inject(GestionLibrosService);

  id = input<string>();

  generos = signal<string[]>([]);
  modoEdicion = signal(false);
  cargando = signal(false);
  enviando = signal(false);
  errorServidor = signal('');

  readonly anioActual = new Date().getFullYear();

  libroForm = this._fb.nonNullable.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    autor: ['', [Validators.required, Validators.maxLength(100)]],
    publicacion: [this.anioActual, [Validators.required, Validators.min(1000), Validators.max(this.anioActual)]],
    genero: ['', Validators.required],
    ejemplares: [1, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this._librosService.getGeneros().subscribe((generos) => {
      this.generos.update((actuales) => [...new Set([...generos, ...actuales])]);
    });

    const id = Number(this.id());
    if (id) {
      this.modoEdicion.set(true);
      this.cargarLibro(id);
    }
  }

  cargarLibro(id: number): void {
    this.cargando.set(true);

    this._librosService.getLibroById(id).subscribe({
      next: (libro) => {
        this.libroForm.patchValue(libro);
        if (!this.generos().includes(libro.genero)) {
          this.generos.update((generos) => [...generos, libro.genero]);
        }
        this.cargando.set(false);
      },
      error: (error) => {
        alert(obtenerMensajeError(error));
        void this._router.navigate(['/catalogo']);
      },
    });
  }

  campoInvalido(campo: string): boolean {
    const control = this.libroForm.get(campo);
    return !!control && control.invalid && control.touched;
  }

  guardar(): void {
    this.errorServidor.set('');

    if (this.libroForm.invalid) {
      this.libroForm.markAllAsTouched();
      return;
    }

    const valores = this.libroForm.getRawValue();
    const libro: LibroRequest = {
      ...valores,
      titulo: valores.titulo.trim(),
      autor: valores.autor.trim(),
    };

    this.enviando.set(true);

    const peticion: Observable<unknown> = this.modoEdicion()
      ? this._gestionService.actualizarLibro({ ...libro, idlibro: Number(this.id()) })
      : this._gestionService.crearLibro(libro);

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        alert(this.modoEdicion() ? 'Libro actualizado correctamente' : 'Libro agregado correctamente');
        void this._router.navigate(['/catalogo']);
      },
      error: (error) => {
        this.enviando.set(false);
        this.errorServidor.set(obtenerMensajeError(error));
      },
    });
  }
}
