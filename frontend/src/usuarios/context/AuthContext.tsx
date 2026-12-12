import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { configurarSesion } from '@/common/api/cliente';
import type { Sesion } from '../types/usuario';
import { borrarSesion, cargarSesion, guardarSesion } from '../utils/sesion';

export interface AuthContextType {
  sesion: Sesion | null;
  iniciarSesion: (sesion: Sesion) => void;
  cerrarSesion: (motivo?: string | null) => void;
  avisoSesion: string | null;
  limpiarAvisoSesion: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion] = useState<Sesion | null>(() => cargarSesion());
  const [avisoSesion, setAvisoSesion] = useState<string | null>(null);
  const sesionRef = useRef(sesion);
  sesionRef.current = sesion;

  const cerrarSesion = useCallback((motivo: string | null = null) => {
    borrarSesion();
    setSesion(null);
    setAvisoSesion(motivo);
  }, []);

  const iniciarSesion = useCallback((nueva: Sesion) => {
    guardarSesion(nueva);
    setAvisoSesion(null);
    setSesion(nueva);
  }, []);

  useLayoutEffect(() => {
    configurarSesion({
      obtenerToken: () => sesionRef.current?.token ?? null,
      alRechazar: () => cerrarSesion('Tu sesión ya no es válida. Inicia sesión de nuevo.'),
    });
    return () => configurarSesion(null);
  }, [cerrarSesion]);

  useEffect(() => {
    if (!sesion) return undefined;
    const restante = sesion.expiraEn - Date.now();
    if (restante <= 0) {
      cerrarSesion('Tu sesión expiró. Inicia sesión de nuevo.');
      return undefined;
    }
    const id = setTimeout(() => cerrarSesion('Tu sesión expiró. Inicia sesión de nuevo.'), Math.min(restante, 2 ** 31 - 1));
    return () => clearTimeout(id);
  }, [sesion, cerrarSesion]);

  const valor = useMemo<AuthContextType>(
    () => ({ sesion, iniciarSesion, cerrarSesion, avisoSesion, limpiarAvisoSesion: () => setAvisoSesion(null) }),
    [sesion, iniciarSesion, cerrarSesion, avisoSesion],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}

export function useSesion(): Sesion {
  const { sesion } = useAuth();
  if (!sesion) throw new Error('useSesion requiere una sesión iniciada');
  return sesion;
}
