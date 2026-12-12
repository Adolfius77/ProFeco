import { solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { Preferencias } from '../types/preferencias';

export const preferenciasService = {
  async obtener({ signal }: ConSenal = {}): Promise<Preferencias> {
    return solicitar<Preferencias>('/api/preferencias', { autenticado: true, signal });
  },

  async agregarFavorito(establecimientoId: number, establecimiento: string): Promise<Preferencias> {
    return solicitar<Preferencias>(`/api/preferencias/favoritos/${encodeURIComponent(establecimientoId)}`, {
      metodo: 'PUT',
      autenticado: true,
      cuerpo: { establecimiento },
    });
  },

  async quitarFavorito(establecimientoId: number): Promise<Preferencias> {
    return solicitar<Preferencias>(`/api/preferencias/favoritos/${encodeURIComponent(establecimientoId)}`, {
      metodo: 'DELETE',
      autenticado: true,
    });
  },

  async agregarALista(productoId: number, producto: string, cantidad = 1): Promise<Preferencias> {
    return solicitar<Preferencias>('/api/preferencias/lista', {
      metodo: 'POST',
      autenticado: true,
      cuerpo: { productoId, producto, cantidad },
    });
  },

  async cambiarArticulo(id: number, cambios: { cantidad?: number; comprado?: boolean }): Promise<Preferencias> {
    return solicitar<Preferencias>(`/api/preferencias/lista/${encodeURIComponent(id)}`, {
      metodo: 'PUT',
      autenticado: true,
      cuerpo: cambios,
    });
  },

  async quitarDeLista(id: number): Promise<Preferencias> {
    return solicitar<Preferencias>(`/api/preferencias/lista/${encodeURIComponent(id)}`, { metodo: 'DELETE', autenticado: true });
  },

  async registrarBusqueda(productoId: number, producto: string): Promise<void> {
    await solicitar<null>('/api/preferencias/busquedas', { metodo: 'POST', autenticado: true, cuerpo: { productoId, producto } });
  },
};
