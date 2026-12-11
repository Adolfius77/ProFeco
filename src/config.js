/**
 * Único lugar donde se deciden las direcciones del API y del WebSocket.
 *
 * Prioridad: window.__PROFECO_CONFIG__ (public/config.js, se puede cambiar en Nginx sin recompilar)
 *          > VITE_API_BASE_URL / VITE_WS_URL (al compilar)
 *          > mismo origen de la página.
 */

const RUTA_WS_OFERTAS = '/ws/ofertas';

function quitarDiagonalFinal(url) {
  return url.replace(/\/+$/, '');
}

function texto(valor) {
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : null;
}

/** Convierte una URL http(s) en ws(s) y le agrega la ruta del socket. */
export function derivarWsUrl(apiBaseUrl, ubicacion) {
  if (apiBaseUrl) {
    const base = new URL(apiBaseUrl);
    base.protocol = base.protocol === 'https:' ? 'wss:' : 'ws:';
    base.pathname = quitarDiagonalFinal(base.pathname) + RUTA_WS_OFERTAS;
    base.search = '';
    base.hash = '';
    return base.toString();
  }
  const protocolo = ubicacion.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocolo}//${ubicacion.host}${RUTA_WS_OFERTAS}`;
}

export function resolverConfig({ runtime = {}, env = {}, ubicacion }) {
  const apiBase = texto(runtime.apiBaseUrl) ?? texto(env.VITE_API_BASE_URL) ?? '';
  const apiBaseUrl = apiBase ? quitarDiagonalFinal(apiBase) : '';
  const wsUrl = texto(runtime.wsUrl) ?? texto(env.VITE_WS_URL) ?? derivarWsUrl(apiBaseUrl, ubicacion);
  return Object.freeze({ apiBaseUrl, wsUrl });
}

export const config = resolverConfig({
  runtime: (typeof window !== 'undefined' && window.__PROFECO_CONFIG__) || {},
  env: import.meta.env,
  ubicacion: typeof window !== 'undefined' ? window.location : { protocol: 'http:', host: 'localhost' },
});
