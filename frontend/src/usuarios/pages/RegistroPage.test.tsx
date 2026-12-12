import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from '@/App';

class SocketInerte {
  readyState = 0;
  close() {}
}

const token = `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.f`;

const json = (estado: number, cuerpo: unknown) =>
  Promise.resolve(new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'content-type': 'application/json' } }));

function montar() {
  return render(
    <MemoryRouter initialEntries={['/registro']} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App wsUrl="ws://prueba/ws/ofertas" />
    </MemoryRouter>,
  );
}

async function llenar(correo: string) {
  const usuario = userEvent.setup();
  await usuario.type(screen.getByLabelText('Nombre'), 'Ana Nueva');
  await usuario.type(screen.getByLabelText('Correo'), correo);
  await usuario.type(screen.getByLabelText('Contraseña'), 'segura123');
  await usuario.type(screen.getByLabelText('Repite la contraseña'), 'segura123');
  await usuario.click(screen.getByRole('button', { name: 'Crear cuenta' }));
}

describe('registro de cuenta', () => {
  let cuerpos: unknown[];

  beforeEach(() => {
    sessionStorage.clear();
    cuerpos = [];
    vi.stubGlobal('WebSocket', SocketInerte);
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, opciones: RequestInit) => {
        if (url === '/api/auth/registro') {
          const cuerpo = JSON.parse(String(opciones.body));
          cuerpos.push(cuerpo);
          if (cuerpo.correo === 'repetido@correo.mx') return json(409, { mensaje: 'Ya existe una cuenta con ese correo' });
          return json(201, { token, rol: 'CONSUMIDOR', nombre: cuerpo.nombre, establecimientoId: null });
        }
        if (url === '/api/productos') return json(200, []);
        return json(200, []);
      }),
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('no envia el formulario si hay errores', async () => {
    montar();
    await userEvent.setup().click(await screen.findByRole('button', { name: 'Crear cuenta' }));
    expect(screen.getByText('Escribe tu nombre.')).toBeTruthy();
    expect(cuerpos).toHaveLength(0);
  });

  it('crea la cuenta y deja la sesion iniciada', async () => {
    montar();
    await screen.findByRole('heading', { name: 'Crear cuenta' });
    await llenar('ana@correo.mx');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeTruthy());
    expect(screen.getByText('Ana Nueva')).toBeTruthy();
    expect(cuerpos[0]).toEqual({ nombre: 'Ana Nueva', correo: 'ana@correo.mx', contrasena: 'segura123' });
  });

  it('avisa si el correo ya existe', async () => {
    montar();
    await screen.findByRole('heading', { name: 'Crear cuenta' });
    await llenar('repetido@correo.mx');
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Ya existe una cuenta con ese correo. Inicia sesión o usa otro correo.');
  });
});
