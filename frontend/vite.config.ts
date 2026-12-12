/// <reference types="vitest" />
import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv, type ProxyOptions } from 'vite';
import react from '@vitejs/plugin-react';

function construirProxy(env: Record<string, string>): Record<string, ProxyOptions> {
  const modo = env.DEV_PROXY_MODO || 'servicios';
  const host = env.DEV_SERVICIOS_HOST || 'localhost';

  if (modo === 'gateway') {
    const gateway = env.DEV_GATEWAY_URL || 'https://localhost:8443';
    const comun: ProxyOptions = { target: gateway, changeOrigin: true, secure: env.DEV_GATEWAY_TLS_ESTRICTO === 'true' };
    return {
      '/api': comun,
      '/ws': { ...comun, ws: true },
    };
  }

  const servicio = (puerto: number): ProxyOptions => ({ target: `http://${host}:${puerto}`, changeOrigin: true });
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
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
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
