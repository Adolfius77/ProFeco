/*
 * La sesión vive en sessionStorage (se borra al cerrar la pestaña).
 * El JWT solo se decodifica para leer `exp` y cerrar la sesión a tiempo: la firma la valida el gateway.
 */

const CLAVE = 'profeco.sesion';
export const ROLES = Object.freeze({ CONSUMIDOR: 'CONSUMIDOR', ESTABLECIMIENTO: 'ESTABLECIMIENTO', PROFECO: 'PROFECO' });

export const NOMBRE_ROL = {
  CONSUMIDOR: 'Consumidor',
  ESTABLECIMIENTO: 'Establecimiento',
  PROFECO: 'ProFeCo',
};

export function leerExpiracion(token) {
  try {
    const partes = token.split('.');
    if (partes.length !== 3) return null;
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const carga = JSON.parse(atob(relleno));
    return typeof carga.exp === 'number' ? carga.exp * 1000 : null;
  } catch {
    return null;
  }
}

export function crearSesion(respuestaLogin, ahora = Date.now()) {
  const { token, rol, nombre, establecimientoId } = respuestaLogin || {};
  if (typeof token !== 'string' || !token || !ROLES[rol]) {
    throw new Error('La respuesta de inicio de sesión no tiene el formato esperado.');
  }
  // Si el token no trae exp, se usa la vida configurada en usuarios (3600 s).
  const expiraEn = leerExpiracion(token) ?? ahora + 3600 * 1000;
  return { token, rol, nombre: nombre || '', establecimientoId: establecimientoId ?? null, expiraEn };
}

export function sesionVigente(sesion, ahora = Date.now()) {
  return Boolean(sesion && sesion.token && sesion.expiraEn > ahora);
}

export function guardarSesion(sesion, almacen = window.sessionStorage) {
  try {
    almacen.setItem(CLAVE, JSON.stringify(sesion));
  } catch {
    /* almacenamiento no disponible: la sesión dura solo en memoria */
  }
}

export function cargarSesion(almacen = window.sessionStorage, ahora = Date.now()) {
  try {
    const sesion = JSON.parse(almacen.getItem(CLAVE));
    if (sesionVigente(sesion, ahora) && ROLES[sesion.rol]) return sesion;
    almacen.removeItem(CLAVE);
  } catch {
    /* sin sesión guardada o ilegible */
  }
  return null;
}

export function borrarSesion(almacen = window.sessionStorage) {
  try {
    almacen.removeItem(CLAVE);
  } catch {
    /* nada que borrar */
  }
}
