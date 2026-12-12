import { solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { Calificacion, NuevaCalificacion, NuevaSugerencia, ResumenCalificaciones, Sugerencia } from '../types/opiniones';

export const opinionesService = {
  async calificar(nueva: NuevaCalificacion): Promise<Calificacion> {
    return solicitar<Calificacion>('/api/calificaciones', { metodo: 'POST', autenticado: true, cuerpo: nueva });
  },

  async resumenDe(establecimientoId: number, { signal }: ConSenal = {}): Promise<ResumenCalificaciones> {
    return solicitar<ResumenCalificaciones>(`/api/calificaciones?establecimientoId=${encodeURIComponent(establecimientoId)}`, {
      autenticado: true,
      signal,
    });
  },

  async sugerir(nueva: NuevaSugerencia): Promise<Sugerencia> {
    return solicitar<Sugerencia>('/api/wishlist', { metodo: 'POST', autenticado: true, cuerpo: nueva });
  },

  async misSugerencias({ signal }: ConSenal = {}): Promise<Sugerencia[]> {
    return solicitar<Sugerencia[]>('/api/wishlist/mias', { autenticado: true, signal });
  },

  async calificacionesDeMiTienda({ signal }: ConSenal = {}): Promise<ResumenCalificaciones> {
    return solicitar<ResumenCalificaciones>('/api/calificaciones/mi-establecimiento', { autenticado: true, signal });
  },

  async wishlistDeMiTienda({ signal }: ConSenal = {}): Promise<Sugerencia[]> {
    return solicitar<Sugerencia[]>('/api/wishlist/mi-establecimiento', { autenticado: true, signal });
  },
};
