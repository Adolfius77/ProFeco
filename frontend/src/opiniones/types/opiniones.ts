export interface Calificacion {
  id: number;
  establecimientoId: number;
  establecimiento: string;
  estrellas: number;
  comentario: string | null;
  autor: string;
  creadaEn: string;
}

export interface ResumenCalificaciones {
  establecimientoId: number;
  promedio: number | null;
  total: number;
  calificaciones: Calificacion[];
}

export interface NuevaCalificacion {
  establecimientoId: number;
  establecimiento: string;
  estrellas: number;
  comentario?: string | null;
}

export interface Sugerencia {
  id: number;
  establecimientoId: number;
  establecimiento: string;
  descripcion: string;
  autor: string;
  creadaEn: string;
}

export interface NuevaSugerencia {
  establecimientoId: number;
  establecimiento: string;
  descripcion: string;
}
