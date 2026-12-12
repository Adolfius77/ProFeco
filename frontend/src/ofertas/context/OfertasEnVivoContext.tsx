import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { config } from '@/common/config/entorno';
import { useAuth } from '@/usuarios/context/AuthContext';
import { ROLES } from '@/usuarios/utils/sesion';
import type { Oferta } from '../types/oferta';
import { crearConexionOfertas, ESTADOS, type ConexionOfertas, type EstadoConexion } from '../services/conexionOfertas';

const MAXIMO_NUEVAS = 50;

interface EstadoSocket {
  estado: EstadoConexion;
  intento: number;
  proximoIntentoEn: number | null;
}

export interface ValorOfertasEnVivo extends EstadoSocket {
  nuevas: Oferta[];
  reconexiones: number;
  reintentarAhora: () => void;
}

const OfertasEnVivoContext = createContext<ValorOfertasEnVivo | null>(null);

export function OfertasEnVivoProvider({ children, url = config.wsUrl }: { children: ReactNode; url?: string }) {
  const { sesion } = useAuth();
  const token = sesion?.rol === ROLES.CONSUMIDOR ? sesion.token : null;
  const [estado, setEstado] = useState<EstadoSocket>({
    estado: token ? ESTADOS.CONECTANDO : ESTADOS.CERRADO,
    intento: 0,
    proximoIntentoEn: null,
  });
  const [nuevas, setNuevas] = useState<Oferta[]>([]);
  const [reconexiones, setReconexiones] = useState(0);
  const conexion = useRef<ConexionOfertas | null>(null);

  useEffect(() => {
    if (!token) {
      setEstado({ estado: ESTADOS.CERRADO, intento: 0, proximoIntentoEn: null });
      setNuevas([]);
      return undefined;
    }
    const c = crearConexionOfertas({
      url: `${url.replace(/\/+$/, '')}/${encodeURIComponent(token)}`,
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
  }, [url, token]);

  const valor = useMemo<ValorOfertasEnVivo>(
    () => ({ ...estado, nuevas, reconexiones, reintentarAhora: () => conexion.current?.reintentarAhora() }),
    [estado, nuevas, reconexiones],
  );
  return <OfertasEnVivoContext.Provider value={valor}>{children}</OfertasEnVivoContext.Provider>;
}

export function useOfertasEnVivo(): ValorOfertasEnVivo {
  const contexto = useContext(OfertasEnVivoContext);
  if (!contexto) throw new Error('useOfertasEnVivo debe usarse dentro de <OfertasEnVivoProvider>');
  return contexto;
}
