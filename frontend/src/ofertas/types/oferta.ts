export interface Oferta {
  id: number;
  establecimientoId: number | null;
  establecimiento: string;
  productoId: number | null;
  producto: string;
  precioOferta: number;
  vigenteHasta: string;
  creadaEn: string;
}

export interface NuevaOferta {
  productoId: number;
  producto: string;
  precioOferta: number;
  vigenteHasta: string;
}

export interface EventoOfertaCreada {
  eventoId?: string;
  ofertaId: number;
  establecimientoId?: number | null;
  establecimiento?: string;
  productoId?: number | null;
  producto?: string;
  precioOferta: number;
  vigenteHasta?: string;
  creadaEn?: string;
}
