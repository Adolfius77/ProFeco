import { solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { Establecimiento, PrecioEstablecimiento, Producto } from '../types/catalogo';


export const catalogoService = {
  async buscarProductos(q: string, { signal }: ConSenal = {}): Promise<Producto[]> {
    const consulta = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    return solicitar<Producto[]>(`/api/productos${consulta}`, { signal });
  },


  async preciosDeProducto(productoId: number | string, { signal }: ConSenal = {}): Promise<PrecioEstablecimiento[]> {
    return solicitar<PrecioEstablecimiento[]>(`/api/productos/${encodeURIComponent(productoId)}/precios`, { signal });
  },

  async listarEstablecimientos({ signal }: ConSenal = {}): Promise<Establecimiento[]> {
    return solicitar<Establecimiento[]>('/api/establecimientos', { signal });
  },

  async publicarPrecio(productoId: number, precio: number): Promise<PrecioEstablecimiento> {
    return solicitar<PrecioEstablecimiento>(`/api/productos/${encodeURIComponent(productoId)}/precio`, {
      metodo: 'PUT',
      autenticado: true,
      cuerpo: { precio },
    });
  },
};
