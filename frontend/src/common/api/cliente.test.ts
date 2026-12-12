import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, configurarSesion, solicitar } from './cliente';

function respuestaJson(estado: number, cuerpo?: unknown) {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status: estado,
    headers: { 'content-type': 'application/json' },
  });
}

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
    expect((error as ApiError).sinConexion).toBe(true);
  });

  describe('sesión registrada', () => {
    afterEach(() => configurarSesion(null));

    it('inyecta el token solo en rutas autenticadas', async () => {
      configurarSesion({ obtenerToken: () => 'tok', alRechazar: vi.fn() });
      const fetchImpl = vi.fn().mockImplementation(() => Promise.resolve(respuestaJson(200, [])));
      await solicitar('/api/reportes', { autenticado: true, fetchImpl, baseUrl: '' });
      await solicitar('/api/productos', { fetchImpl, baseUrl: '' });
      expect(fetchImpl.mock.calls[0][1].headers.Authorization).toBe('Bearer tok');
      expect(fetchImpl.mock.calls[1][1].headers.Authorization).toBeUndefined();
    });

    it('avisa a la sesión cuando el gateway responde 401', async () => {
      const alRechazar = vi.fn();
      configurarSesion({ obtenerToken: () => 'vencido', alRechazar });
      const fetchImpl = vi.fn().mockResolvedValue(new Response(null, { status: 401 }));
      await expect(solicitar('/api/sanciones/establecimientos', { autenticado: true, fetchImpl, baseUrl: '' })).rejects.toThrow();
      expect(alRechazar).toHaveBeenCalledOnce();
    });
  });
});
