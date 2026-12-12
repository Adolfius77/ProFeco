import { useCarga } from '@/common/hooks/useCarga';
import { reportesService } from '../services/reportesService';
import type { EstadoReporte } from '../types/reporte';

export function useReportes(estado: EstadoReporte | '') {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => reportesService.listar(estado, { signal }),
    [estado],
    'No se pudieron cargar los reportes.',
  );
  return { reportes: datos, cargando, error, recargar };
}
