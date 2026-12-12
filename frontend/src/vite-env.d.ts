/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

interface ConfigEnTiempoDeEjecucion {
  apiBaseUrl?: string;
  wsUrl?: string;
}

interface Window {
  __PROFECO_CONFIG__?: ConfigEnTiempoDeEjecucion;
}
