export type EstadoReporte = 'PENDIENTE' | 'VALIDADO' | 'RECHAZADO';

export interface NuevoReporte {
  establecimientoId: number;
  establecimiento: string;
  productoId: number;
  producto: string;
  precioPublicado: number;
  precioCobrado: number;
  comentario?: string | null;
}

export interface Reporte extends NuevoReporte {
  id: number;
  estado: EstadoReporte;
  reportadoPor: string;
  creadoEn: string;
  validadoPor?: string | null;
  validadoEn?: string | null;
}
