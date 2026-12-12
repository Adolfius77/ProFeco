import { ApiError, solicitar } from '@/common/api/cliente';
import type { Credenciales, DatosRegistro, RespuestaLogin, Sesion } from '../types/usuario';
import { crearSesion } from '../utils/sesion';

export const authService = {
  async login({ correo, contrasena }: Credenciales): Promise<Sesion> {
    try {
      const respuesta = await solicitar<RespuestaLogin>('/api/auth/login', {
        metodo: 'POST',
        cuerpo: { correo: correo.trim(), contrasena },
      });
      return crearSesion(respuesta);
    } catch (error: unknown) {
      if (error instanceof ApiError && error.estado === 401) {
        throw new Error('Correo o contraseña incorrectos. Verifica tus datos.');
      }
      throw error;
    }
  },

  async registrar({ nombre, correo, contrasena }: DatosRegistro): Promise<Sesion> {
    try {
      const respuesta = await solicitar<RespuestaLogin>('/api/auth/registro', {
        metodo: 'POST',
        cuerpo: { nombre: nombre.trim(), correo: correo.trim(), contrasena },
      });
      return crearSesion(respuesta);
    } catch (error: unknown) {
      if (error instanceof ApiError && error.estado === 409) {
        throw new Error('Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.');
      }
      throw error;
    }
  },
};
