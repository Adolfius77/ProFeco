import { useCallback, useEffect, useRef, useState, type DependencyList } from 'react';
import type { ConSenal } from '../types/comunes';
import { mensajeDeError } from '../utils/errores';

export interface ResultadoCarga<T> {
  datos: T | null;
  cargando: boolean;
  error: string | null;
  recargar: () => void;
}

export function useCarga<T>(
  consulta: (opciones: Required<ConSenal>) => Promise<T>,
  dependencias: DependencyList,
  mensajePorDefecto?: string,
): ResultadoCarga<T> {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const consultaRef = useRef(consulta);
  consultaRef.current = consulta;

  useEffect(() => {
    const controlador = new AbortController();
    setCargando(true);
    setError(null);
    consultaRef
      .current({ signal: controlador.signal })
      .then((resultado) => {
        if (!controlador.signal.aborted) setDatos(resultado);
      })
      .catch((e: unknown) => {
        if (!controlador.signal.aborted) setError(mensajeDeError(e, mensajePorDefecto));
      })
      .finally(() => {
        if (!controlador.signal.aborted) setCargando(false);
      });
    return () => controlador.abort();
    // Las dependencias vienen definidas por cada consumidor del hook.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, mensajePorDefecto, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { datos, cargando, error, recargar };
}
