import { describe, expect, it } from 'vitest';
import { validarFormularioReporte } from './reglasReportes';

describe('reglas de reportes', () => {
  it('validarFormularioReporte exige precios distintos', () => {
    const base = { productoId: '1', establecimientoId: '2', precioPublicado: '30', precioCobrado: '30' };
    expect(validarFormularioReporte(base).precioCobrado).toMatch(/igual/);
    expect(validarFormularioReporte({ ...base, precioCobrado: '35' })).toEqual({});
  });
});
