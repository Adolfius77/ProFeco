import { describe, expect, it, vi } from 'vitest';
import { derivarWsUrl, resolverConfig } from '../config.js';
import { ApiError, solicitar } from '../api/cliente.js';
import { crearSesion, cargarSesion, guardarSesion, leerExpiracion, sesionVigente } from '../auth/sesion.js';
import { combinarOfertas, validarFormularioReporte, validarOferta } from '../util/reglas.js';

const jwtCon = (carga) => `x.${btoa(JSON.stringify(carga)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.firma`;

function respuestaJson(estado, cuerpo) {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  });
}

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

describe('cliente API', () => {
  it('no manda Authorization en rutas públicas', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuestaJson(200, []));
    await solicitar('/api/productos', { fetchImpl, baseUrl: '' });
    const [url, opciones] = fetchImpl.mock.calls[0];
    expect(url).toBe('/api/productos');
    expect(opciones.headers.Authorization).toBeUndefined();
    expect(opciones.credentials).toBe('omit');
  });

  it('manda Bearer y JSON cuando hay token y cuerpo', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuestaJson(201, { id: 1 }));
    const r = await solicitar('/api/ofertas', { metodo: 'POST', token: 'abc', cuerpo: { a: 1 }, fetchImpl, baseUrl: 'https://gw:8443' });
    const [url, opciones] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://gw:8443/api/ofertas');
    expect(opciones.headers.Authorization).toBe('Bearer abc');
    expect(opciones.headers['Content-Type']).toBe('application/json');
    expect(opciones.body).toBe('{"a":1}');
    // El frontend NO inventa las cabeceras que le corresponden al gateway
    expect(opciones.headers['X-Establecimiento-Id']).toBeUndefined();
    expect(r).toEqual({ id: 1 });
  });

  it('usa el mensaje del servidor (MensajeError) en los errores', async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuestaJson(401, { mensaje: 'Correo o contrasena incorrectos' }));
    await expect(solicitar('/api/auth/login', { metodo: 'POST', cuerpo: {}, fetchImpl, baseUrl: '' })).rejects.toMatchObject({
      name: 'ApiError',
      estado: 401,
      message: 'Correo o contrasena incorrectos',
    });
  });

  it('da un mensaje genérico si no hay cuerpo y distingue la falta de red', async () => {
    const f403 = vi.fn().mockResolvedValue(new Response(null, { status: 403 }));
    await expect(solicitar('/api/reportes', { token: 't', fetchImpl: f403, baseUrl: '' })).rejects.toThrow('no tiene permiso');

    const sinRed = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const error = await solicitar('/api/ofertas', { fetchImpl: sinRed, baseUrl: '' }).catch((e) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect(error.sinConexion).toBe(true);
  });
});

describe('sesión', () => {
  it('lee exp del JWT y crea la sesión desde LoginResponse', () => {
    const token = jwtCon({ exp: 2000000000, upn: 'tienda@demo.mx' });
    expect(leerExpiracion(token)).toBe(2000000000 * 1000);
    const s = crearSesion({ token, rol: 'ESTABLECIMIENTO', nombre: 'Súper del Valle', establecimientoId: 1 });
    expect(s).toMatchObject({ rol: 'ESTABLECIMIENTO', establecimientoId: 1, expiraEn: 2000000000 * 1000 });
  });

  it('rechaza respuestas sin token o con rol desconocido', () => {
    expect(() => crearSesion({ rol: 'CONSUMIDOR' })).toThrow();
    expect(() => crearSesion({ token: 'a.b.c', rol: 'ADMIN' })).toThrow();
  });

  it('descarta sesiones expiradas al cargar', () => {
    const almacen = new Map();
    const fake = { getItem: (k) => almacen.get(k) ?? null, setItem: (k, v) => almacen.set(k, v), removeItem: (k) => almacen.delete(k) };
    guardarSesion({ token: 't', rol: 'PROFECO', expiraEn: 1000 }, fake);
    expect(cargarSesion(fake, 5000)).toBeNull();
    expect(almacen.size).toBe(0);
    expect(sesionVigente({ token: 't', expiraEn: 6000 }, 5000)).toBe(true);
  });
});

describe('reglas de formularios', () => {
  it('validarOferta replica las reglas de OfertaResource', () => {
    const hoy = '2026-12-11';
    expect(validarOferta({ productoId: '', precioOferta: '0', vigenteHasta: '2026-12-10' }, hoy)).toEqual({
      productoId: expect.any(String),
      precioOferta: expect.any(String),
      vigenteHasta: expect.any(String),
    });
    expect(validarOferta({ productoId: '3', precioOferta: '29.90', vigenteHasta: hoy }, hoy)).toEqual({});
  });

  it('validarFormularioReporte exige precios distintos', () => {
    const base = { productoId: '1', establecimientoId: '2', precioPublicado: '30', precioCobrado: '30' };
    expect(validarFormularioReporte(base).precioCobrado).toMatch(/igual/);
    expect(validarFormularioReporte({ ...base, precioCobrado: '35' })).toEqual({});
  });

  it('combinarOfertas quita duplicados, vencidas y marca las nuevas', () => {
    const api = [{ id: 1, vigenteHasta: '2026-12-20', creadaEn: '2026-12-10T10:00' }];
    const vivo = [
      { id: 1, vigenteHasta: '2026-12-20', creadaEn: '2026-12-10T10:00' },
      { id: 2, vigenteHasta: '2026-12-11', creadaEn: '2026-12-11T09:00' },
      { id: 3, vigenteHasta: '2026-12-01', creadaEn: '2026-12-11T09:30' },
    ];
    const r = combinarOfertas(api, vivo, '2026-12-11');
    expect(r.map((o) => [o.id, o.nueva])).toEqual([
      [2, true],
      [1, false],
    ]);
  });
});
