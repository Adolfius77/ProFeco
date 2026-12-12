import { config } from '../config/entorno';

const TIEMPO_LIMITE_MS = 15000;

interface DetalleError {
  estado?: number;
  sinConexion?: boolean;
}

export class ApiError extends Error {
  readonly estado: number;
  readonly sinConexion: boolean;

  constructor(mensaje: string, { estado = 0, sinConexion = false }: DetalleError = {}) {
    super(mensaje);
    this.name = 'ApiError';
    this.estado = estado;
    this.sinConexion = sinConexion;
  }
}

const MENSAJES_POR_ESTADO: Record<number, string> = {
  400: 'La solicitud no es válida.',
  401: 'Tu sesión no es válida o expiró. Inicia sesión de nuevo.',
  403: 'Tu cuenta no tiene permiso para esta acción.',
  404: 'No se encontró lo que buscabas.',
  409: 'La operación entra en conflicto con el estado actual.',
  502: 'El servidor no está disponible en este momento.',
  503: 'El servidor no está disponible en este momento.',
  504: 'El servidor tardó demasiado en responder.',
};

interface SesionCliente {
  obtenerToken: () => string | null;
  alRechazar: () => void;
}

let sesion: SesionCliente = { obtenerToken: () => null, alRechazar: () => {} };
export function configurarSesion(nueva: SesionCliente | null): void {
  sesion = nueva ?? { obtenerToken: () => null, alRechazar: () => {} };
}

async function leerCuerpo(respuesta: Response): Promise<unknown> {
  if (respuesta.status === 204) return null;
  const tipo = respuesta.headers.get('content-type') || '';
  if (!tipo.includes('application/json')) return null;
  try {
    return await respuesta.json();
  } catch {
    return null;
  }
}

function mensajeDelServidor(datos: unknown): string | null {
  if (datos && typeof datos === 'object' && 'mensaje' in datos && typeof datos.mensaje === 'string') return datos.mensaje;
  return null;
}

export type Metodo = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface OpcionesSolicitud {
  metodo?: Metodo;
  cuerpo?: unknown;
  autenticado?: boolean;
  token?: string;
  signal?: AbortSignal;
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}

export async function solicitar<T>(
  ruta: string,
  { metodo = 'GET', cuerpo, autenticado = false, token, signal, fetchImpl = fetch, baseUrl }: OpcionesSolicitud = {},
): Promise<T> {
  const credencial = token ?? (autenticado ? sesion.obtenerToken() : null);
  const cabeceras: Record<string, string> = { Accept: 'application/json' };
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (credencial) cabeceras.Authorization = `Bearer ${credencial}`;

  const controlador = new AbortController();
  const temporizador = setTimeout(() => controlador.abort(new DOMException('timeout', 'TimeoutError')), TIEMPO_LIMITE_MS);
  const alAbortarExterno = () => controlador.abort(signal?.reason);
  if (signal) {
    if (signal.aborted) controlador.abort(signal.reason);
    else signal.addEventListener('abort', alAbortarExterno, { once: true });
  }

  let respuesta: Response;
  try {
    respuesta = await fetchImpl(`${baseUrl ?? config.apiBaseUrl}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      signal: controlador.signal,
      credentials: 'omit',
    });
  } catch (error) {
    if (signal?.aborted) throw error;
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
  if (respuesta.ok) return datos as T;

  if (respuesta.status === 401 && credencial) sesion.alRechazar();
  throw new ApiError(
    mensajeDelServidor(datos) || MENSAJES_POR_ESTADO[respuesta.status] || `Error inesperado (${respuesta.status}).`,
    { estado: respuesta.status },
  );
}

