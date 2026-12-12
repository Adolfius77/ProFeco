export interface Favorito {
  establecimientoId: number;
  establecimiento: string;
}

export interface ArticuloLista {
  id: number;
  productoId: number;
  producto: string;
  cantidad: number;
  comprado: boolean;
}

export interface ProductoBuscado {
  productoId: number;
  producto: string;
  veces: number;
}

export interface Preferencias {
  favoritos: Favorito[];
  lista: ArticuloLista[];
  masBuscados: ProductoBuscado[];
}
