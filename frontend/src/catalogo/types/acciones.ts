export interface AccionesConsumidor {
  ocupado: boolean;
  esFavorito: (establecimientoId: number) => boolean;
  alternarFavorito: (establecimientoId: number, establecimiento: string) => void;
  estaEnLista: (productoId: number) => boolean;
  agregarALista: (productoId: number, producto: string) => void;
  registrarBusqueda: (productoId: number, producto: string) => void;
}
