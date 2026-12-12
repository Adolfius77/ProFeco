import { describe, expect, it } from 'vitest';
import { validarCalificacion, validarSugerencia } from './reglasOpiniones';

describe('reglas de opiniones', () => {
  it('validarCalificacion exige tienda y de 1 a 5 estrellas', () => {
    expect(validarCalificacion({ establecimientoId: '', estrellas: 0, comentario: '' })).toEqual({
      establecimientoId: expect.any(String),
      estrellas: expect.any(String),
    });
    expect(validarCalificacion({ establecimientoId: '1', estrellas: 5, comentario: 'Muy bien' })).toEqual({});
    expect(validarCalificacion({ establecimientoId: '1', estrellas: 3, comentario: 'x'.repeat(501) }).comentario).toBeTruthy();
  });

  it('validarSugerencia exige tienda y una descripción', () => {
    expect(validarSugerencia({ establecimientoId: '1', descripcion: '   ' }).descripcion).toBeTruthy();
    expect(validarSugerencia({ establecimientoId: '1', descripcion: 'Leche deslactosada' })).toEqual({});
  });
});
