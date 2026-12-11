// Configuración en tiempo de ejecución. NO pongas secretos aquí: este archivo es público.
//
// Vacío = se usa VITE_API_BASE_URL / VITE_WS_URL del build, y si tampoco existen,
// el mismo origen de la página (lo que necesita el proxy de `npm run dev`).
//
// En el contenedor de Nginx este archivo se regenera al arrancar (ver deploy/40-profeco-config.sh).
window.__PROFECO_CONFIG__ = {
  // apiBaseUrl: 'https://localhost:8443',
  // wsUrl: 'wss://localhost:8443/ws/ofertas',
};
