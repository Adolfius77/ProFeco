import { useEffect, useMemo, useRef } from 'react';
import { useCarga } from '@/common/hooks/useCarga';
import { useOfertasEnVivo } from '../context/OfertasEnVivoContext';
import { ofertasService } from '../services/ofertasService';
import { combinarOfertas } from '../utils/reglasOfertas';

export function useOfertas() {
  const { nuevas, reconexiones } = useOfertasEnVivo();
  const { datos, cargando, error, recargar } = useCarga(
    ({ signal }) => ofertasService.listarVigentes({ signal }),
    [],
    'No se pudo cargar la lista de ofertas.',
  );

  const ultimaReconexion = useRef(reconexiones);
  useEffect(() => {
    if (reconexiones !== ultimaReconexion.current) {
      ultimaReconexion.current = reconexiones;
      recargar();
    }
  }, [reconexiones, recargar]);

  const ofertas = useMemo(() => combinarOfertas(datos ?? [], nuevas), [datos, nuevas]);

  return { ofertas, ultimaNueva: nuevas[0] ?? null, cargando, cargoAlgunaVez: datos !== null, error, recargar };
}
