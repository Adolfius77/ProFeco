import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { iniciarSesion } from '../api/endpoints.js';
import { registrarRechazoDeSesion } from '../api/cliente.js';
import { borrarSesion, cargarSesion, crearSesion, guardarSesion } from './sesion.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(() => cargarSesion());
  const [aviso, setAviso] = useState(null);

  const cerrarSesion = useCallback((motivo = null) => {
    borrarSesion();
    setSesion(null);
    setAviso(motivo);
  }, []);

  const entrar = useCallback(async (correo, contrasena) => {
    const respuesta = await iniciarSesion(correo, contrasena);
    const nueva = crearSesion(respuesta);
    guardarSesion(nueva);
    setAviso(null);
    setSesion(nueva);
    return nueva;
  }, []);

  // 401 de cualquier ruta protegida → sesión cerrada con aviso
  useEffect(() => {
    registrarRechazoDeSesion(() => cerrarSesion('Tu sesión ya no es válida. Inicia sesión de nuevo.'));
    return () => registrarRechazoDeSesion(null);
  }, [cerrarSesion]);

  // Cierre automático cuando el JWT expira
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

  const valor = useMemo(
    () => ({ sesion, entrar, cerrarSesion, aviso, limpiarAviso: () => setAviso(null) }),
    [sesion, entrar, cerrarSesion, aviso],
  );
  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
