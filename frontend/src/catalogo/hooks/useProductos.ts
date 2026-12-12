import { useCarga } from '@/common/hooks/useCarga';
import { catalogoService } from '../services/catalogoService';

export function useProductos(consulta = '') {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => catalogoService.buscarProductos(consulta, { signal }),
    [consulta],
    'No se pudo consultar el catálogo.',
  );
  return { productos: datos, cargando, error, recargar };
}
