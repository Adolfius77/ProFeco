import { config } from '../config.js';

const TIEMPO_LIMITE_MS = 15000;

export class ApiError extends Error {
  constructor(mensaje, { estado = 0, sinConexion = false } = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.estado = estado;
    this.sinConexion = sinConexion;
  }
}

const MENSAJES_POR_ESTADO = {
  400: 'La solicitud no es válida.',
  401: 'Tu sesión no es válida o expiró. Inicia sesión de nuevo.',
  403: 'Tu cuenta no tiene permiso para esta acción.',
  404: 'No se encontró lo que buscabas.',
  409: 'La operación entra en conflicto con el estado actual.',
  502: 'El servidor no está disponible en este momento.',
  503: 'El servidor no está disponible en este momento.',
  504: 'El servidor tardó demasiado en responder.',
};

// Se registra desde AuthContext: si el servidor rechaza el token, se cierra la sesión local.
let alRechazarSesion = null;
export function registrarRechazoDeSesion(funcion) {
  alRechazarSesion = funcion;
}

async function leerCuerpo(respuesta) {
  if (respuesta.status === 204) return null;
  const tipo = respuesta.headers.get('content-type') || '';
  if (tipo.includes('application/json')) {
    try {
      return await respuesta.json();
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * fetch con manejo uniforme de errores.
 * El JWT se manda como `Authorization: Bearer` solo si se pasa `token` (rutas protegidas).
 */
export async function solicitar(ruta, { metodo = 'GET', cuerpo, token, signal, fetchImpl = fetch, baseUrl } = {}) {
  const cabeceras = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (token) cabeceras.Authorization = `Bearer ${token}`;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(new DOMException('timeout', 'TimeoutError')), TIEMPO_LIMITE_MS);
  const alAbortarExterno = () => controlador.abort(signal.reason);
  if (signal) {
    if (signal.aborted) controlador.abort(signal.reason);
    else signal.addEventListener('abort', alAbortarExterno, { once: true });
  }

  let respuesta;
  try {
    respuesta = await fetchImpl(`${baseUrl ?? config.apiBaseUrl}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
      credentials: 'omit',
    });
  } catch (error) {
    if (signal?.aborted) throw error; // cancelación pedida por el componente
    const porTiempo = controlador.signal.aborted;
    throw new ApiError(
      porTiempo ? 'El servidor tardó demasiado en responder.' : 'No se pudo contactar al servidor. Revisa tu conexión.',
      { sinConexion: true },
    );
  } finally {
    clearTimeout(temporizador);
    signal?.removeEventListener('abort', alAbortarExterno);
  }

  const datos = await leerCuerpo(respuesta);
  if (respuesta.ok) return datos;

  if (respuesta.status === 401 && token && alRechazarSesion) alRechazarSesion();
  const mensajeServidor = datos && typeof datos.mensaje === 'string' ? datos.mensaje : null;
  throw new ApiError(mensajeServidor || MENSAJES_POR_ESTADO[respuesta.status] || `Error inesperado (${respuesta.status}).`, {
    estado: respuesta.status,
  });
}
