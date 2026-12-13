export interface LibroModel {
  idlibro: number;
  titulo: string;
  autor: string;
  publicacion: number;
  genero: string;
  ejemplares: number;
  disponibles: number;
}

export interface LibroRequest {
  idlibro?: number;
  titulo: string;
  autor: string;
  publicacion: number;
  genero: string;
  ejemplares: number;
}

export interface FiltroCatalogo {
  texto?: string;
  genero?: string;
  orden?: string;
}

export const NOMBRES_ORDEN: Partial<Record<string, string>> = {
  titulo: 'Título (A-Z)',
  autor: 'Autor (A-Z)',
  recientes: 'Más recientes',
  disponibles: 'Más disponibles',
};
