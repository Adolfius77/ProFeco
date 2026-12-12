import type { Errores } from '@/common/types/comunes';


export interface FormularioReporte {
  productoId: string;
  establecimientoId: string;
  precioPublicado: string;
  precioCobrado: string;
  comentario: string;
}

export function validarFormularioReporte(
  f: Omit<FormularioReporte, 'comentario'> & { comentario?: string },
): Errores<keyof FormularioReporte> {
  const errores: Errores<keyof FormularioReporte> = {};
  if (!f.productoId) errores.productoId = 'Elige el producto.';
  if (!f.establecimientoId) errores.establecimientoId = 'Elige el establecimiento.';
  const pub = Number(f.precioPublicado);
  const cob = Number(f.precioCobrado);
  if (f.precioPublicado === '' || !(pub > 0)) errores.precioPublicado = 'Debe ser mayor a cero.';
  if (f.precioCobrado === '' || !(cob > 0)) errores.precioCobrado = 'Debe ser mayor a cero.';
  if (!errores.precioPublicado && !errores.precioCobrado && pub === cob) {
    errores.precioCobrado = 'Es igual al precio publicado; no hay inconsistencia que reportar.';
  }
  return errores;
}
