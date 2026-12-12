import { describe, expect, it } from 'vitest';
import { derivarWsUrl, resolverConfig } from './entorno';

describe('configuración por entorno', () => {
  const local = { protocol: 'http:', host: 'localhost:5173' };

  it('usa el mismo origen cuando no hay configuración', () => {
    expect(resolverConfig({ ubicacion: local })).toEqual({ apiBaseUrl: '', wsUrl: 'ws://localhost:5173/ws/ofertas' });
    expect(derivarWsUrl('', { protocol: 'https:', host: 'profeco.mx' })).toBe('wss://profeco.mx/ws/ofertas');
  });

  it('deriva WSS desde un API HTTPS y quita la diagonal final', () => {
    const c = resolverConfig({ env: { VITE_API_BASE_URL: 'https://localhost:8443/' }, ubicacion: local });
    expect(c.apiBaseUrl).toBe('https://localhost:8443');
    expect(c.wsUrl).toBe('wss://localhost:8443/ws/ofertas');
  });

  it('la configuración en tiempo de ejecución gana sobre la del build', () => {
    const c = resolverConfig({
      runtime: { apiBaseUrl: 'https://api.ejemplo:8443', wsUrl: 'wss://ws.ejemplo/ws/ofertas' },
      env: { VITE_API_BASE_URL: 'http://otro' },
      ubicacion: local,
    });
    expect(c).toEqual({ apiBaseUrl: 'https://api.ejemplo:8443', wsUrl: 'wss://ws.ejemplo/ws/ofertas' });
  });
});
