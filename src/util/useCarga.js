import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Ejecuta una función asíncrona que recibe { signal } y expone { datos, error, cargando, recargar }.
 * Cancela la solicitud anterior si cambian las dependencias o se desmonta el componente.
 */
export function useCarga(funcion, dependencias) {
  const [estado, setEstado] = useState({ datos: null, error: null, cargando: true });
  const [version, setVersion] = useState(0);
  const funcionRef = useRef(funcion);
  funcionRef.current = funcion;

  useEffect(() => {
    const controlador = new AbortController();
    setEstado((previo) => ({ ...previo, error: null, cargando: true }));
    funcionRef
      .current({ signal: controlador.signal })
      .then((datos) => {
        if (!controlador.signal.aborted) setEstado({ datos, error: null, cargando: false });
      })
      .catch((error) => {
        if (!controlador.signal.aborted) setEstado((previo) => ({ ...previo, error, cargando: false }));
      });
    return () => controlador.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...dependencias, version]);

  const recargar = useCallback(() => setVersion((v) => v + 1), []);
  return { ...estado, recargar };
}
