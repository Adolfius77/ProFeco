import { useCarga } from '@/common/hooks/useCarga';
import { opinionesService } from '../services/opinionesService';
import type { ResumenCalificaciones } from '../types/opiniones';

export function useResumenCalificaciones(establecimientoId: number | null, version = 0) {
  const { datos, cargando, error } = useCarga(
    ({ signal }): Promise<ResumenCalificaciones | null> =>
      establecimientoId ? opinionesService.resumenDe(establecimientoId, { signal }) : Promise.resolve(null),
    [establecimientoId, version],
    'No se pudo cargar el promedio de la tienda.',
  );
  return { resumen: datos, cargando, error };
}
