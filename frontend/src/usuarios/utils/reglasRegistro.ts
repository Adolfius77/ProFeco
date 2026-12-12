import type { Errores } from '@/common/types/comunes';

export interface FormularioRegistro {
  nombre: string;
  correo: string;
  contrasena: string;
  confirmacion: string;
}

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MINIMO_CONTRASENA = 8;

export function validarRegistro(f: FormularioRegistro): Errores<keyof FormularioRegistro> {
  const errores: Errores<keyof FormularioRegistro> = {};
  const nombre = f.nombre.trim();
  const correo = f.correo.trim();
  if (nombre.length < 2) errores.nombre = 'Escribe tu nombre.';
  else if (nombre.length > 80) errores.nombre = 'Máximo 80 caracteres.';
  if (!correo) errores.correo = 'Escribe tu correo.';
  else if (correo.length > 120 || !CORREO.test(correo)) errores.correo = 'Escribe un correo válido, por ejemplo ana@correo.mx.';
  if (f.contrasena.length < MINIMO_CONTRASENA) errores.contrasena = `Usa al menos ${MINIMO_CONTRASENA} caracteres.`;
  else if (new TextEncoder().encode(f.contrasena).length > 72) errores.contrasena = 'La contraseña es demasiado larga.';
  if (!f.confirmacion) errores.confirmacion = 'Repite la contraseña.';
  else if (f.confirmacion !== f.contrasena) errores.confirmacion = 'Las contraseñas no coinciden.';
  return errores;
}
