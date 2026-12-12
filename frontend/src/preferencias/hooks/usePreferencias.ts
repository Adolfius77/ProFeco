import { useEffect, useState } from 'react';
import { useCarga } from '@/common/hooks/useCarga';
import { mensajeDeError } from '@/common/utils/errores';
import { preferenciasService } from '../services/preferenciasService';
import type { Preferencias } from '../types/preferencias';

export function usePreferencias(habilitado = true) {
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }): Promise<Preferencias | null> => (habilitado ? preferenciasService.obtener({ signal }) : Promise.resolve(null)),
    [habilitado],
    'No se pudieron cargar tus preferencias.',
  );
  const [actuales, setActuales] = useState<Preferencias | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  useEffect(() => setActuales(null), [datos]);

  const preferencias = actuales ?? datos;

  const ejecutar = async (accion: () => Promise<Preferencias>): Promise<boolean> => {
    setOcupado(true);
    setErrorAccion(null);
    try {
      setActuales(await accion());
      return true;
    } catch (e: unknown) {
      setErrorAccion(mensajeDeError(e, 'No se pudo guardar el cambio. Inténtalo de nuevo.'));
      return false;
    } finally {
      setOcupado(false);
    }
  };

  const esFavorito = (establecimientoId: number) =>
    preferencias?.favoritos.some((f) => f.establecimientoId === establecimientoId) ?? false;

  const alternarFavorito = (establecimientoId: number, establecimiento: string) =>
    ejecutar(() =>
      esFavorito(establecimientoId)
        ? preferenciasService.quitarFavorito(establecimientoId)
        : preferenciasService.agregarFavorito(establecimientoId, establecimiento),
    );

  const estaEnLista = (productoId: number) => preferencias?.lista.some((a) => a.productoId === productoId) ?? false;

  const registrarBusqueda = (productoId: number, producto: string) => {
    if (!habilitado) return;
    preferenciasService.registrarBusqueda(productoId, producto).catch(() => undefined);
  };

  return {
    preferencias,
    cargando,
    error,
    recargar,
    ocupado,
    errorAccion,
    limpiarErrorAccion: () => setErrorAccion(null),
    esFavorito,
    alternarFavorito,
    estaEnLista,
    agregarALista: (productoId: number, producto: string) => ejecutar(() => preferenciasService.agregarALista(productoId, producto)),
    cambiarCantidad: (id: number, cantidad: number) => ejecutar(() => preferenciasService.cambiarArticulo(id, { cantidad })),
    marcarComprado: (id: number, comprado: boolean) => ejecutar(() => preferenciasService.cambiarArticulo(id, { comprado })),
    quitarDeLista: (id: number) => ejecutar(() => preferenciasService.quitarDeLista(id)),
    quitarFavorito: (establecimientoId: number) => ejecutar(() => preferenciasService.quitarFavorito(establecimientoId)),
    registrarBusqueda,
  };
}

export type AccionesPreferencias = ReturnType<typeof usePreferencias>;
