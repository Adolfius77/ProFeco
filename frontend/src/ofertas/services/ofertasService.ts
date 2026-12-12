import { ApiError, solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { NuevaOferta, Oferta } from '../types/oferta';

export const ofertasService = {
  async listarVigentes({ signal }: ConSenal = {}): Promise<Oferta[]> {
    return solicitar<Oferta[]>('/api/ofertas', { autenticado: true, signal });
  },

  async crear({ productoId, producto, precioOferta, vigenteHasta }: NuevaOferta): Promise<Oferta> {
    try {
      return await solicitar<Oferta>('/api/ofertas', {
        metodo: 'POST',
        autenticado: true,
        cuerpo: { productoId, producto, precioOferta, vigenteHasta } satisfies NuevaOferta,
      });
    } catch (error: unknown) {
      if (error instanceof ApiError && error.estado === 403) {
        throw new Error('Solo una cuenta de establecimiento puede publicar ofertas.');
      }
      throw error;
    }
  },
};
