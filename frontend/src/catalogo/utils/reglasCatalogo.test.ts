import { describe, expect, it } from 'vitest';
import { validarPrecio } from './reglasCatalogo';

describe('reglas del catálogo', () => {
  it('acepta precios con hasta dos decimales', () => {
    expect(validarPrecio('26.75')).toBeNull();
    expect(validarPrecio(' 30 ')).toBeNull();
  });

  it('rechaza vacío, cero, negativos y más de dos decimales', () => {
    expect(validarPrecio('')).toMatch(/Escribe/);
    expect(validarPrecio('0')).toMatch(/mayor a cero/);
    expect(validarPrecio('-3')).toMatch(/números/);
    expect(validarPrecio('1.999')).toMatch(/dos decimales/);
  });
});
