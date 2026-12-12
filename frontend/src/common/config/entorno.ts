
const RUTA_WS_OFERTAS = '/ws/ofertas';

export interface ConfigApp {
  readonly apiBaseUrl: string;
  readonly wsUrl: string;
}

export interface Ubicacion {
  protocol: string;
  host: string;
}

interface EntradaConfig {
  runtime?: ConfigEnTiempoDeEjecucion;
  env?: Partial<Record<'VITE_API_BASE_URL' | 'VITE_WS_URL', string | undefined>>;
  ubicacion: Ubicacion;
}

function quitarDiagonalFinal(url: string): string {
  return url.replace(/\/+$/, '');
}

function texto(valor: unknown): string | null {
  return typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : null;
}

export function derivarWsUrl(apiBaseUrl: string, ubicacion: Ubicacion): string {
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

export function resolverConfig({ runtime = {}, env = {}, ubicacion }: EntradaConfig): ConfigApp {
  const apiBase = texto(runtime.apiBaseUrl) ?? texto(env.VITE_API_BASE_URL) ?? '';
  const apiBaseUrl = apiBase ? quitarDiagonalFinal(apiBase) : '';
  const wsUrl = texto(runtime.wsUrl) ?? texto(env.VITE_WS_URL) ?? derivarWsUrl(apiBaseUrl, ubicacion);
  return Object.freeze({ apiBaseUrl, wsUrl });
}

export const config: ConfigApp = resolverConfig({
  runtime: (typeof window !== 'undefined' && window.__PROFECO_CONFIG__) || {},
  env: import.meta.env,
  ubicacion: typeof window !== 'undefined' ? window.location : { protocol: 'http:', host: 'localhost' },
});
