import { describe, expect, it } from 'vitest';
import { validarRegistro } from './reglasRegistro';

const valido = { nombre: 'Ana López', correo: 'ana@correo.mx', contrasena: 'segura123', confirmacion: 'segura123' };

describe('validarRegistro', () => {
  it('acepta un formulario completo', () => {
    expect(validarRegistro(valido)).toEqual({});
  });

  it('marca cada campo con problema', () => {
    const errores = validarRegistro({ nombre: ' ', correo: 'ana@', contrasena: 'corta', confirmacion: 'otra' });
    expect(Object.keys(errores).sort()).toEqual(['confirmacion', 'contrasena', 'correo', 'nombre']);
  });

  it('pide que las contraseñas coincidan', () => {
    expect(validarRegistro({ ...valido, confirmacion: 'segura124' })).toEqual({ confirmacion: 'Las contraseñas no coinciden.' });
  });
});
