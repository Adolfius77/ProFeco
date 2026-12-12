import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mensajeDeError } from '@/common/utils/errores';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import type { DatosRegistro } from '../types/usuario';

export function useRegistro() {
  const [enviando, setEnviando] = useState(false);
  const [errorServidor, setErrorServidor] = useState<string | null>(null);
  const { iniciarSesion, limpiarAvisoSesion } = useAuth();
  const navigate = useNavigate();

  const limpiarError = () => setErrorServidor(null);

  const registrar = async (datos: DatosRegistro): Promise<boolean> => {
    limpiarError();
    limpiarAvisoSesion();
    setEnviando(true);
    try {
      const sesion = await authService.registrar(datos);
      iniciarSesion(sesion);
      navigate('/', { replace: true });
      return true;
    } catch (e: unknown) {
      setErrorServidor(mensajeDeError(e, 'No se pudo crear la cuenta. Inténtalo de nuevo.'));
      setEnviando(false);
      return false;
    }
  };

  return { enviando, errorServidor, registrar, limpiarError };
}
