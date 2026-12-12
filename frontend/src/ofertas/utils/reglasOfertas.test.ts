import { describe, expect, it } from 'vitest';
import { combinarOfertas, validarOferta } from './reglasOfertas';

describe('reglas de ofertas', () => {
  it('validarOferta replica las reglas de OfertaResource', () => {
    const hoy = '2026-12-11';
    expect(validarOferta({ productoId: '', precioOferta: '0', vigenteHasta: '2026-12-10' }, hoy)).toEqual({
      productoId: expect.any(String),
      precioOferta: expect.any(String),
      vigenteHasta: expect.any(String),
    });
    expect(validarOferta({ productoId: '3', precioOferta: '29.90', vigenteHasta: hoy }, hoy)).toEqual({});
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
