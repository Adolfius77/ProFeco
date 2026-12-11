import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Proxy SOLO para `npm run dev`. No forma parte del bundle.
 *
 * DEV_PROXY_MODO=servicios (por defecto): cada prefijo va directo a su microservicio,
 *   util mientras no exista el api-gateway. Ojo: asi nadie valida el JWT ni agrega
 *   las cabeceras X-Usuario / X-Establecimiento-Id, por lo que POST /api/ofertas responde 400.
 * DEV_PROXY_MODO=gateway: todo /api y /ws va a DEV_GATEWAY_URL (por defecto https://localhost:8443).
 *
 * Las variables DEV_* no empiezan con VITE_, asi que Vite nunca las mete al bundle.
 */
function construirProxy(env) {
  const modo = env.DEV_PROXY_MODO || 'servicios';
  const host = env.DEV_SERVICIOS_HOST || 'localhost';

  if (modo === 'gateway') {
    const gateway = env.DEV_GATEWAY_URL || 'https://localhost:8443';
    const comun = { target: gateway, changeOrigin: true, secure: env.DEV_GATEWAY_TLS_ESTRICTO === 'true' };
    return {
      '/api': comun,
      '/ws': { ...comun, ws: true },
    };
  }

  const servicio = (puerto) => ({ target: `http://${host}:${puerto}`, changeOrigin: true });
  return {
    '/api/auth': servicio(8081),
    '/api/productos': servicio(8082),
    '/api/establecimientos': servicio(8082),
    '/api/ofertas': servicio(8083),
    '/api/reportes': servicio(8084),
    '/api/sanciones': servicio(8085),
    '/ws/ofertas': { target: `ws://${host}:8086`, ws: true, changeOrigin: true },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: construirProxy(env),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
    test: {
      environment: 'jsdom',
      globals: false,
      restoreMocks: true,
    },
  };
});
