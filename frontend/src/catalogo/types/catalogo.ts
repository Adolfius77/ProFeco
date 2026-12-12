
export interface Producto {
  id: number;
  nombre: string;
  presentacion?: string | null;
  marca?: string | null;
}


export interface PrecioEstablecimiento {
  establecimientoId: number;
  establecimiento: string;
  precio: number;
  actualizadoEn?: string | null;
}

export interface Establecimiento {
  id: number;
  nombre: string;
  direccion?: string | null;
}
