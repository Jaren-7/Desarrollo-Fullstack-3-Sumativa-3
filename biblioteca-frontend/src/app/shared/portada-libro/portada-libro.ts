import { Component, computed, input, linkedSignal } from '@angular/core';

const SIN_PORTADA = 'img/logo.png';

export function archivoPortada(titulo: string): string {
  const nombre = titulo
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `img/libros/${nombre}.jpg`;
}

@Component({
  selector: 'app-portada-libro',
  template: `
    <img
      [src]="fallo() ? sinPortada : ruta()"
      [alt]="'Portada de ' + titulo()"
      [class]="clase()"
      loading="lazy"
      (error)="fallo.set(true)"
    />
  `,
})
export class PortadaLibro {
  titulo = input.required<string>();
  clase = input('portada');

  ruta = computed(() => archivoPortada(this.titulo()));
  fallo = linkedSignal({ source: this.ruta, computation: () => false });

  readonly sinPortada = SIN_PORTADA;
}
