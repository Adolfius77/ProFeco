import { useCarga } from '@/common/hooks/useCarga';
import { reportesService } from '../services/reportesService';

export function useReportesDeMiTienda() {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => reportesService.deMiEstablecimiento({ signal }),
    [],
    'No se pudieron cargar las inconsistencias reportadas.',
  );
  return { reportes: datos, cargando, error, recargar };
}
