import { useCarga } from '@/common/hooks/useCarga';
import { useEstablecimientos } from '@/catalogo/hooks/useEstablecimientos';
import { sancionesService } from '../services/sancionesService';

export function useSanciones() {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => sancionesService.resumenPorEstablecimiento({ signal }),
    [],
    'No se pudo cargar el resumen de sanciones.',
  );
  const { nombreDe } = useEstablecimientos();

  return { resumen: datos, cargando, error, recargar, nombreDe };
}
