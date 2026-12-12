import { useCarga } from '@/common/hooks/useCarga';
import { catalogoService } from '../services/catalogoService';
import type { PrecioEstablecimiento } from '../types/catalogo';

export function usePreciosDeProducto(productoId: number | string | null) {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }): Promise<PrecioEstablecimiento[] | null> =>
      productoId ? catalogoService.preciosDeProducto(productoId, { signal }) : Promise.resolve(null),
    [productoId],
    'No se pudieron cargar los precios.',
  );
  return { precios: datos, cargando, error, recargar };
}
