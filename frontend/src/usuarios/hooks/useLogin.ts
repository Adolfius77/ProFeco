import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '@/common/utils/errores';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import type { Credenciales, Rol } from '../types/usuario';
import { ROLES } from '../utils/sesion';

const DESTINO_POR_ROL: Record<Rol, string> = {
  [ROLES.CONSUMIDOR]: '/',
  [ROLES.ESTABLECIMIENTO]: '/ofertas/nueva',
  [ROLES.PROFECO]: '/reportes',
};

export function useLogin() {
  const [cargando, setCargando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const { iniciarSesion, limpiarAvisoSesion } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const desde = (location.state as { desde?: string } | null)?.desde;
  const destinoPara = (rol: Rol) => desde || DESTINO_POR_ROL[rol];

  const limpiarError = () => setErrorServidor(null);

  const ejecutarLogin = async (credenciales: Credenciales): Promise<boolean> => {
    limpiarError();
    limpiarAvisoSesion();
    setCargando(true);
    try {
      const sesion = await authService.login(credenciales);
      iniciarSesion(sesion);
      navigate(destinoPara(sesion.rol), { replace: true });
      return true;
    } catch (e: unknown) {
      setErrorServidor(mensajeDeError(e, 'No se pudo iniciar sesión. Inténtalo de nuevo.'));
      setCargando(false);
      return false;
    }
  };

  return { cargando, errorServidor, ejecutarLogin, limpiarError, destinoPara };
}
