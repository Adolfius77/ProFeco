import { useCarga } from '@/common/hooks/useCarga';
import { opinionesService } from '../services/opinionesService';

export function useRetroalimentacionTienda() {
  const calificaciones = useCarga(
    ({ signal }) => opinionesService.calificacionesDeMiTienda({ signal }),
    [],
    'No se pudieron cargar las calificaciones.',
  );
  const wishlist = useCarga(({ signal }) => opinionesService.wishlistDeMiTienda({ signal }), [], 'No se pudo cargar la wishlist.');
  return {
    resumen: calificaciones.datos,
    cargandoResumen: calificaciones.cargando,
    errorResumen: calificaciones.error,
    recargarResumen: calificaciones.recargar,
    sugerencias: wishlist.datos,
    cargandoSugerencias: wishlist.cargando,
    errorSugerencias: wishlist.error,
    recargarSugerencias: wishlist.recargar,
  };
}
