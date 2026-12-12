import type { RespuestaLogin, Rol, Sesion } from '../types/usuario';

const CLAVE = 'profeco.sesion';

export const ROLES = Object.freeze({
  CONSUMIDOR: 'CONSUMIDOR',
  ESTABLECIMIENTO: 'ESTABLECIMIENTO',
  PROFECO: 'PROFECO',
} as const satisfies Record<Rol, Rol>);

export const NOMBRE_ROL: Record<Rol, string> = {
  CONSUMIDOR: 'Consumidor',
  ESTABLECIMIENTO: 'Establecimiento',
  PROFECO: 'ProFeCo',
};

export type Almacen = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === 'string' && Object.prototype.hasOwnProperty.call(ROLES, valor);
}

export function leerExpiracion(token: string): number | null {
  try {
    const partes = token.split('.');
    if (partes.length !== 3) return null;
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const carga: unknown = JSON.parse(atob(relleno));
    if (carga && typeof carga === 'object' && 'exp' in carga && typeof carga.exp === 'number') return carga.exp * 1000;
    return null;
  } catch {
    return null;
  }
}

export function crearSesion(respuestaLogin: Partial<RespuestaLogin> | null | undefined, ahora = Date.now()): Sesion {
  const { token, rol, nombre, establecimientoId } = respuestaLogin || {};
  if (typeof token !== 'string' || !token || !esRol(rol)) {
    throw new Error('La respuesta de inicio de sesión no tiene el formato esperado.');
  }
  const expiraEn = leerExpiracion(token) ?? ahora + 3600 * 1000;
  return { token, rol, nombre: nombre || '', establecimientoId: establecimientoId ?? null, expiraEn };
}

export function sesionVigente(sesion: Pick<Sesion, 'token' | 'expiraEn'> | null | undefined, ahora = Date.now()): boolean {
  return Boolean(sesion && sesion.token && sesion.expiraEn > ahora);
}

export function guardarSesion(sesion: Sesion, almacen: Almacen = window.sessionStorage): void {
  try {
    almacen.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    return;
  }
}

export function cargarSesion(almacen: Almacen = window.sessionStorage, ahora = Date.now()): Sesion | null {
  try {
    const sesion = JSON.parse(almacen.getItem(CLAVE) ?? 'null') as Sesion | null;
    if (sesionVigente(sesion, ahora) && sesion && esRol(sesion.rol)) return sesion;
    almacen.removeItem(CLAVE);
  } catch {
    return null;
  }
  return null;
}

export function borrarSesion(almacen: Almacen = window.sessionStorage): void {
  try {
    almacen.removeItem(CLAVE);
  } catch {
    return;
  }
}
