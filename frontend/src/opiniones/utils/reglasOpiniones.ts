import type { Errores } from '@/common/types/comunes';

export interface FormularioCalificacion {
  establecimientoId: string;
  estrellas: number;
  comentario: string;
}

export interface FormularioSugerencia {
  establecimientoId: string;
  descripcion: string;
}

export function validarCalificacion(f: FormularioCalificacion): Errores<keyof FormularioCalificacion> {
  const errores: Errores<keyof FormularioCalificacion> = {};
  if (!f.establecimientoId) errores.establecimientoId = 'Elige el establecimiento.';
  if (!Number.isInteger(f.estrellas) || f.estrellas < 1 || f.estrellas > 5) errores.estrellas = 'Elige de 1 a 5 estrellas.';
  if (f.comentario.length > 500) errores.comentario = 'Máximo 500 caracteres.';
  return errores;
}

export function validarSugerencia(f: FormularioSugerencia): Errores<keyof FormularioSugerencia> {
  const errores: Errores<keyof FormularioSugerencia> = {};
  if (!f.establecimientoId) errores.establecimientoId = 'Elige el establecimiento.';
  if (!f.descripcion.trim()) errores.descripcion = 'Describe qué te gustaría que ofrecieran.';
  else if (f.descripcion.length > 300) errores.descripcion = 'Máximo 300 caracteres.';
  return errores;
}
