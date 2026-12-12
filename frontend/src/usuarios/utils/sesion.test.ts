import { describe, expect, it } from 'vitest';
import { crearSesion, cargarSesion, guardarSesion, leerExpiracion, sesionVigente, type Almacen } from './sesion';
import type { RespuestaLogin } from '../types/usuario';

const jwtCon = (carga: Record<string, unknown>) => `x.${btoa(JSON.stringify(carga)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')}.firma`;

describe('sesión', () => {
  it('lee exp del JWT y crea la sesión desde LoginResponse', () => {
    const token = jwtCon({ exp: 2000000000, upn: 'tienda@demo.mx' });
    expect(leerExpiracion(token)).toBe(2000000000 * 1000);
    const s = crearSesion({ token, rol: 'ESTABLECIMIENTO', nombre: 'Súper del Valle', establecimientoId: 1 });
    expect(s).toMatchObject({ rol: 'ESTABLECIMIENTO', establecimientoId: 1, expiraEn: 2000000000 * 1000 });
  });

  it('rechaza respuestas sin token o con rol desconocido', () => {
    expect(() => crearSesion({ rol: 'CONSUMIDOR' })).toThrow();
    expect(() => crearSesion({ token: 'a.b.c', rol: 'ADMIN' } as unknown as RespuestaLogin)).toThrow();
  });

  it('descarta sesiones expiradas al cargar', () => {
    const almacen = new Map<string, string>();
    const fake: Almacen = {
      getItem: (k) => almacen.get(k) ?? null,
      setItem: (k, v) => {
        almacen.set(k, v);
      },
      removeItem: (k) => {
        almacen.delete(k);
      },
    };
    guardarSesion({ token: 't', rol: 'PROFECO', nombre: '', establecimientoId: null, expiraEn: 1000 }, fake);
    expect(cargarSesion(fake, 5000)).toBeNull();
    expect(almacen.size).toBe(0);
    expect(sesionVigente({ token: 't', expiraEn: 6000 }, 5000)).toBe(true);
  });
});
