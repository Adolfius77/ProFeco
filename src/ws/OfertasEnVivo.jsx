import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { config } from '../config.js';
import { crearConexionOfertas, ESTADOS } from './conexionOfertas.js';

const OfertasEnVivoContext = createContext(null);
const MAXIMO_NUEVAS = 50;

/**
 * Mantiene una sola conexión al socket para toda la app (no se reinicia al cambiar de pantalla).
 * `reconexiones` sube cada vez que el socket vuelve tras caerse: la pantalla de ofertas
 * lo usa para recargar GET /api/ofertas y no perder las ofertas publicadas mientras estuvo desconectado.
 */
export function OfertasEnVivoProvider({ children, url = config.wsUrl }) {
  const [estado, setEstado] = useState({ estado: ESTADOS.CONECTANDO, intento: 0, proximoIntentoEn: null });
  const [nuevas, setNuevas] = useState([]);
  const [reconexiones, setReconexiones] = useState(0);
  const conexion = useRef(null);

  useEffect(() => {
    const c = crearConexionOfertas({
      url,
      alRecibirOferta: (oferta) =>
        setNuevas((previas) => [oferta, ...previas.filter((o) => o.id !== oferta.id)].slice(0, MAXIMO_NUEVAS)),
      alCambiarEstado: ({ estado: e, intento, proximoIntentoEn = null, eraReconexion }) => {
        setEstado({ estado: e, intento, proximoIntentoEn });
        if (e === ESTADOS.CONECTADO && eraReconexion) setReconexiones((n) => n + 1);
      },
    });
    conexion.current = c;
    c.conectar();
    return () => c.cerrar();
  }, [url]);

  const valor = useMemo(
    () => ({ ...estado, nuevas, reconexiones, reintentarAhora: () => conexion.current?.reintentarAhora() }),
    [estado, nuevas, reconexiones],
  );
  return <OfertasEnVivoContext.Provider value={valor}>{children}</OfertasEnVivoContext.Provider>;
}

export function useOfertasEnVivo() {
  const contexto = useContext(OfertasEnVivoContext);
  if (!contexto) throw new Error('useOfertasEnVivo debe usarse dentro de <OfertasEnVivoProvider>');
  return contexto;
}
