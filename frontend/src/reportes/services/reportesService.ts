import { ApiError, solicitar } from '@/common/api/cliente';
import type { ConSenal } from '@/common/types/comunes';
import type { EstadoReporte, NuevoReporte, Reporte } from '../types/reporte';

function traducirRevision(error: unknown): never {
  if (error instanceof ApiError && error.estado === 409) {
    throw new ApiError('Este reporte ya fue revisado. La lista se actualizó.', { estado: 409 });
  }
  throw error;
}

export const reportesService = {
  async crear(datos: NuevoReporte): Promise<Reporte> {
    return solicitar<Reporte>('/api/reportes', {
      metodo: 'POST',
      autenticado: true,
      cuerpo: {
        establecimientoId: datos.establecimientoId,
        establecimiento: datos.establecimiento,
        productoId: datos.productoId,
        producto: datos.producto,
        precioPublicado: datos.precioPublicado,
        precioCobrado: datos.precioCobrado,
        comentario: datos.comentario || null,
      } satisfies NuevoReporte,
    });
  },


  async listar(estado: EstadoReporte | '', { signal }: ConSenal = {}): Promise<Reporte[]> {
    const filtro = estado ? `?estado=${encodeURIComponent(estado)}` : '';
    return solicitar<Reporte[]>(`/api/reportes${filtro}`, { autenticado: true, signal });
  },


  async validar(id: number): Promise<Reporte> {
    return solicitar<Reporte>(`/api/reportes/${encodeURIComponent(id)}/validar`, { metodo: 'PUT', autenticado: true }).catch(traducirRevision);
  },

  async rechazar(id: number): Promise<Reporte> {
    return solicitar<Reporte>(`/api/reportes/${encodeURIComponent(id)}/rechazar`, { metodo: 'PUT', autenticado: true }).catch(traducirRevision);
  },

  async deMiEstablecimiento({ signal }: ConSenal = {}): Promise<Reporte[]> {
    return solicitar<Reporte[]>('/api/reportes/mi-establecimiento', { autenticado: true, signal });
  },
};
