import { solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { ResumenSancion } from '../types/sancion';

export const sancionesService = {
  async resumenPorEstablecimiento({ signal }: ConSenal = {}): Promise<ResumenSancion[]> {
    return solicitar<ResumenSancion[]>('/api/sanciones/establecimientos', { autenticado: true, signal });
  },
};
