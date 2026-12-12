import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { App } from './App';

class SocketInerte {
  static ultimo: SocketInerte | null = null;
  readyState = 0;
  url: string;
  constructor(url: string) {
    this.url = url;
    SocketInerte.ultimo = this;
  }
  close() {}
}

const json = (estado: number, cuerpo: unknown) =>
  Promise.resolve(new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'content-type': 'application/json' } }));

const tokenValido = `x.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 }))}.f`;

interface Llamada extends RequestInit {
  url: string;
  headers: Record<string, string>;
}

function montar(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App wsUrl="ws://prueba/ws/ofertas" />
    </MemoryRouter>,
  );
}

describe('pantallas', () => {
  let llamadas: Llamada[];
  beforeEach(() => {
    SocketInerte.ultimo = null;
    sessionStorage.clear();
    llamadas = [];
    vi.stubGlobal('WebSocket', SocketInerte);
    vi.stubGlobal(
      'fetch',
      vi.fn((url: string, opciones: RequestInit) => {
        llamadas.push({ url, ...opciones, headers: opciones.headers as Record<string, string> });
        if (url === '/api/auth/login') return json(200, { token: tokenValido, rol: 'ESTABLECIMIENTO', nombre: 'Súper del Valle', establecimientoId: 1 });
        if (url === '/api/productos') return json(200, [{ id: 3, nombre: 'Aceite vegetal', presentacion: '1 L', marca: 'Dorado' }]);
        if (url === '/api/ofertas' && opciones.method === 'POST')
          return json(201, { id: 9, producto: 'Aceite vegetal', precioOferta: 39.9, vigenteHasta: '2099-01-01' });
        if (url === '/api/ofertas') return json(200, []);
        return json(404, { mensaje: 'no' });
      }),
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('muestra estado vacío de ofertas y conecta el socket con el token en la ruta', async () => {
    sessionStorage.setItem(
      'profeco.sesion',
      JSON.stringify({ token: tokenValido, rol: 'CONSUMIDOR', nombre: 'Ana', establecimientoId: null, expiraEn: Date.now() + 3600000 }),
    );
    montar('/ofertas');
    expect(await screen.findByText('No hay ofertas vigentes por ahora.')).toBeTruthy();
    expect(screen.getAllByText(/Conectando/).length).toBeGreaterThan(0);
    expect(SocketInerte.ultimo?.url).toBe(`ws://prueba/ws/ofertas/${encodeURIComponent(tokenValido)}`);
  });

  it('inicia sesión, refleja el rol y publica una oferta con el formato de NuevaOferta', async () => {
    const usuario = userEvent.setup();
    montar('/login');
    await usuario.type(screen.getByLabelText('Correo'), 'tienda@demo.mx');
    await usuario.type(screen.getByLabelText('Contraseña'), 'secreta');
    await usuario.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('heading', { name: 'Publicar oferta' })).toBeTruthy();
    const nav = screen.getByRole('navigation', { name: 'Principal' });
    expect(within(nav).getByText('Establecimiento')).toBeTruthy();
    expect(sessionStorage.getItem('profeco.sesion')).not.toContain('secreta');

    await usuario.selectOptions(await screen.findByLabelText('Producto'), '3');
    await usuario.type(screen.getByLabelText('Precio de oferta (MXN)'), '39.90');
    await usuario.type(screen.getByLabelText('Vigente hasta'), '2099-01-01');
    await usuario.click(screen.getByRole('button', { name: 'Publicar oferta' }));

    await waitFor(() => expect(screen.getByText(/Oferta publicada/)).toBeTruthy());
    const post = llamadas.find((l) => l.url === '/api/ofertas' && l.method === 'POST');
    expect(JSON.parse(String(post?.body))).toEqual({ productoId: 3, producto: 'Aceite vegetal', precioOferta: 39.9, vigenteHasta: '2099-01-01' });
    expect(post?.headers.Authorization).toBe(`Bearer ${tokenValido}`);
    const getProductos = llamadas.find((l) => l.url === '/api/productos');
    expect(getProductos?.headers.Authorization).toBeUndefined();
  });

  it('manda al login si se abre una pantalla protegida sin sesión y no abre el socket', async () => {
    montar('/sanciones');
    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeTruthy();
    expect(SocketInerte.ultimo).toBeNull();
  });
});
