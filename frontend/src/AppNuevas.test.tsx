import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';

class SocketInerte {
  readyState = 0;
  close() {}
}

const json = (estado: number, cuerpo: unknown) =>
  Promise.resolve(new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status: estado, headers: { 'content-type': 'application/json' } }));

const token = `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.f`;

interface Llamada {
  url: string;
  method: string;
  body: unknown;
  auth: string | undefined;
}

function iniciar(rol: string, establecimientoId: number | null) {
  sessionStorage.setItem(
    'profeco.sesion',
    JSON.stringify({ token, rol, nombre: rol === 'CONSUMIDOR' ? 'Ana' : 'Súper del Valle', establecimientoId, expiraEn: Date.now() + 3600000 }),
  );
}

function montar(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App wsUrl="ws://prueba/ws/ofertas" />
    </MemoryRouter>,
  );
}

const PRODUCTO = { id: 3, nombre: 'Aceite vegetal', presentacion: '1 L', marca: 'Dorado' };
const PRECIOS = [{ establecimientoId: 1, establecimiento: 'Súper del Valle', precio: 39.9, actualizadoEn: null }];
const TIENDAS = [{ id: 1, nombre: 'Súper del Valle', direccion: null }];

describe('funciones del consumidor y de la tienda', () => {
  let llamadas: Llamada[];
  let prefs: { favoritos: unknown[]; lista: unknown[]; masBuscados: unknown[] };

  beforeEach(() => {
    sessionStorage.clear();
    llamadas = [];
    prefs = { favoritos: [], lista: [], masBuscados: [] };
    vi.stubGlobal('WebSocket', SocketInerte);
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, opciones: RequestInit) => {
        const method = opciones.method ?? 'GET';
        const body = opciones.body ? JSON.parse(String(opciones.body)) : undefined;
        llamadas.push({ url, method, body, auth: (opciones.headers as Record<string, string>).Authorization });
        if (url === '/api/productos') return json(200, [PRODUCTO]);
        if (url === '/api/productos/3/precios') return json(200, PRECIOS);
        if (url === '/api/productos/3/precio') return json(200, { ...PRECIOS[0], precio: body.precio });
        if (url === '/api/establecimientos') return json(200, TIENDAS);
        if (url === '/api/preferencias') return json(200, prefs);
        if (url === '/api/preferencias/busquedas') return json(204, null);
        if (url === '/api/preferencias/favoritos/1') {
          prefs = { ...prefs, favoritos: [{ establecimientoId: 1, establecimiento: 'Súper del Valle' }] };
          return json(200, prefs);
        }
        if (url === '/api/preferencias/lista') {
          prefs = { ...prefs, lista: [{ id: 5, productoId: 3, producto: 'Aceite vegetal', cantidad: 1, comprado: false }] };
          return json(201, prefs);
        }
        if (url.startsWith('/api/calificaciones?')) return json(200, { establecimientoId: 1, promedio: null, total: 0, calificaciones: [] });
        if (url === '/api/calificaciones')
          return json(201, { id: 7, establecimientoId: 1, establecimiento: 'Súper del Valle', estrellas: body.estrellas, comentario: body.comentario, autor: 'ana', creadaEn: '2026-12-11T10:00' });
        if (url === '/api/wishlist/mias') return json(200, []);
        return json(404, { mensaje: 'no' });
      }),
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('el consumidor registra la búsqueda, marca una favorita y agrega a su lista desde Productos', async () => {
    iniciar('CONSUMIDOR', null);
    const usuario = userEvent.setup();
    montar('/');
    await usuario.click(await screen.findByRole('button', { name: 'Ver precios' }));
    await usuario.click(await screen.findByRole('button', { name: 'Marcar Súper del Valle como favorita' }));
    await usuario.click(screen.getByRole('button', { name: 'Agregar a mi lista' }));

    expect(await screen.findByRole('button', { name: 'En tu lista' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Quitar Súper del Valle como favorita' })).toBeTruthy();
    expect(llamadas.find((l) => l.url === '/api/preferencias/busquedas')?.body).toEqual({ productoId: 3, producto: 'Aceite vegetal' });
    const fav = llamadas.find((l) => l.url === '/api/preferencias/favoritos/1');
    expect(fav?.method).toBe('PUT');
    expect(fav?.auth).toBe(`Bearer ${token}`);
  });

  it('sin sesión el catálogo no muestra favoritas ni pide preferencias', async () => {
    const usuario = userEvent.setup();
    montar('/');
    await usuario.click(await screen.findByRole('button', { name: 'Ver precios' }));
    expect(await screen.findByText('Súper del Valle')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /como favorita/ })).toBeNull();
    expect(llamadas.some((l) => l.url.startsWith('/api/preferencias'))).toBe(false);
  });

  it('el consumidor califica una tienda con estrellas y comentario', async () => {
    iniciar('CONSUMIDOR', null);
    const usuario = userEvent.setup();
    montar('/opinar');
    const selects = await screen.findAllByLabelText('Establecimiento');
    await waitFor(() => expect(screen.getAllByRole('option', { name: 'Súper del Valle' }).length).toBeGreaterThan(0));
    await usuario.selectOptions(selects[0], '1');
    await usuario.click(screen.getByRole('radio', { name: '4 estrellas' }));
    await usuario.type(screen.getByLabelText('Comentario (opcional)'), 'Buena atención');
    await usuario.click(screen.getByRole('button', { name: 'Enviar calificación' }));

    expect(await screen.findByText(/Calificaste a Súper del Valle con 4 de 5/)).toBeTruthy();
    expect(llamadas.find((l) => l.url === '/api/calificaciones')?.body).toEqual({
      establecimientoId: 1,
      establecimiento: 'Súper del Valle',
      estrellas: 4,
      comentario: 'Buena atención',
    });
  });

  it('la tienda publica un precio y el gateway recibe solo el precio', async () => {
    iniciar('ESTABLECIMIENTO', 1);
    const usuario = userEvent.setup();
    montar('/mis-precios');
    const campo = await screen.findByLabelText('Nuevo precio de Aceite vegetal');
    expect(screen.getByText(/Actual/)).toBeTruthy();
    await usuario.type(campo, '41.50');
    await usuario.click(screen.getByRole('button', { name: 'Publicar' }));

    expect(await screen.findByText(/Precio de Aceite vegetal publicado/)).toBeTruthy();
    const put = llamadas.find((l) => l.url === '/api/productos/3/precio');
    expect(put?.method).toBe('PUT');
    expect(put?.body).toEqual({ precio: 41.5 });
    expect(put?.auth).toBe(`Bearer ${token}`);
  });

  it('un consumidor no puede abrir Mis precios', async () => {
    iniciar('CONSUMIDOR', null);
    montar('/mis-precios');
    expect(await screen.findByRole('heading', { name: 'Sin permiso' })).toBeTruthy();
  });
});
