import { useCarga } from '@/common/hooks/useCarga';
import { opinionesService } from '../services/opinionesService';

export function useMisSugerencias() {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => opinionesService.misSugerencias({ signal }),
    [],
    'No se pudo cargar tu wishlist.',
  );
  return { sugerencias: datos, cargando, error, recargar };
}
