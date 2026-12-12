import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  calcularRetraso,
  crearConexionOfertas,
  ESTADOS,
  eventoAOferta,
  type CambioDeEstado,
  type EstadoConexion,
  type SocketMinimo,
} from './conexionOfertas';
import type { Oferta } from '../types/oferta';

class SocketFalso implements SocketMinimo {
  static instancias: SocketFalso[] = [];
  url: string;
  readyState = 0;
  onopen: SocketMinimo['onopen'] = null;
  onmessage: SocketMinimo['onmessage'] = null;
  onerror: SocketMinimo['onerror'] = null;
  onclose: SocketMinimo['onclose'] = null;
  constructor(url: string) {
    this.url = url;
    this.readyState = 0;
    SocketFalso.instancias.push(this);
  }
  abrir() {
    this.readyState = 1;
    this.onopen?.();
  }
  recibir(datos: unknown) {
    this.onmessage?.({ data: typeof datos === 'string' ? datos : JSON.stringify(datos) });
  }
  caer() {
    this.readyState = 3;
    this.onclose?.({ code: 1006 });
  }
  rechazar(code: number) {
    this.readyState = 3;
    this.onclose?.({ code });
  }
  close() {
    this.readyState = 3;
    this.onclose?.({ code: 1000 });
  }
}

type TipoRed = 'online' | 'offline';

function ventanaFalsa(enLinea = true) {
  const oyentes: Partial<Record<TipoRed, () => void>> = {};
  return {
    navigator: { onLine: enLinea },
    addEventListener: (tipo: TipoRed, f: () => void) => {
      oyentes[tipo] = f;
    },
    removeEventListener: (tipo: TipoRed) => {
      delete oyentes[tipo];
    },
    disparar: (tipo: TipoRed) => oyentes[tipo]?.(),
    oyentes,
  };
}

const EVENTO = {
  eventoId: 'e-1',
  ofertaId: 7,
  establecimientoId: 1,
  establecimiento: 'Súper del Valle',
  productoId: 2,
  producto: 'Frijol negro',
  precioOferta: 38.5,
  vigenteHasta: '2026-12-31',
  creadaEn: '2026-12-11T08:00:00',
};

describe('conexión WebSocket de ofertas', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    SocketFalso.instancias = [];
  });
  afterEach(() => vi.useRealTimers());

  it('convierte OfertaCreada a la forma de OfertaDTO', () => {
    expect(eventoAOferta(EVENTO)).toMatchObject({ id: 7, producto: 'Frijol negro', precioOferta: 38.5 });
    expect(eventoAOferta({ foo: 1 })).toBeNull();
  });

  it('el retraso crece exponencialmente y tiene tope', () => {
    const fijo = () => 0.5;
    expect(calcularRetraso(1, { aleatorio: fijo })).toBe(1000);
    expect(calcularRetraso(3, { aleatorio: fijo })).toBe(4000);
    expect(calcularRetraso(20, { aleatorio: fijo })).toBe(30000);
  });

  it('entrega ofertas, ignora basura y reconecta tras una caída', () => {
    const recibidas: Oferta[] = [];
    const estados: CambioDeEstado[] = [];
    const c = crearConexionOfertas({
      url: 'wss://gw:8443/ws/ofertas',
      WebSocketImpl: SocketFalso,
      ventana: ventanaFalsa(),
      alRecibirOferta: (o) => recibidas.push(o),
      alCambiarEstado: (e) => estados.push(e),
      opcionesRetraso: { aleatorio: () => 0.5 },
    });
    c.conectar();
    const primero = SocketFalso.instancias[0];
    expect(primero.url).toBe('wss://gw:8443/ws/ofertas');
    primero.abrir();
    primero.recibir('no es json');
    primero.recibir({ hola: 'mundo' });
    primero.recibir(EVENTO);
    expect(recibidas).toHaveLength(1);

    primero.caer();
    expect(estados.at(-1)).toMatchObject({ estado: ESTADOS.RECONECTANDO, intento: 1 });
    vi.advanceTimersByTime(999);
    expect(SocketFalso.instancias).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(SocketFalso.instancias).toHaveLength(2);

    SocketFalso.instancias[1].caer();
    vi.advanceTimersByTime(1999);
    expect(SocketFalso.instancias).toHaveLength(2);
    vi.advanceTimersByTime(1);
    SocketFalso.instancias[2].abrir();
    expect(estados.at(-1)).toMatchObject({ estado: ESTADOS.CONECTADO, eraReconexion: true, intento: 0 });
    c.cerrar();
  });

  it('cerrar() detiene los reintentos', () => {
    const c = crearConexionOfertas({ url: 'ws://x', WebSocketImpl: SocketFalso, ventana: ventanaFalsa() });
    c.conectar();
    SocketFalso.instancias[0].abrir();
    c.cerrar();
    vi.advanceTimersByTime(60000);
    expect(SocketFalso.instancias).toHaveLength(1);
  });

  it('sin red espera al evento online en lugar de reintentar a ciegas', () => {
    const ventana = ventanaFalsa();
    const estados: EstadoConexion[] = [];
    const c = crearConexionOfertas({ url: 'ws://x', WebSocketImpl: SocketFalso, ventana, alCambiarEstado: (e) => estados.push(e.estado) });
    c.conectar();
    SocketFalso.instancias[0].abrir();
    ventana.navigator.onLine = false;
    ventana.disparar('offline');
    SocketFalso.instancias[0].caer();
    expect(estados.at(-1)).toBe(ESTADOS.SIN_RED);
    vi.advanceTimersByTime(60000);
    expect(SocketFalso.instancias).toHaveLength(1);
    ventana.navigator.onLine = true;
    ventana.disparar('online');
    expect(SocketFalso.instancias).toHaveLength(2);
    c.cerrar();
    expect(ventana.oyentes).toEqual({});
  });
});

describe('rechazo del servidor', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    SocketFalso.instancias = [];
  });
  afterEach(() => vi.useRealTimers());

  it.each([4401, 4403])('con cierre %i deja de reintentar', (codigo) => {
    const estados: CambioDeEstado[] = [];
    const c = crearConexionOfertas({
      url: 'wss://x/ws/ofertas/t',
      WebSocketImpl: SocketFalso,
      ventana: null,
      alCambiarEstado: (e) => estados.push(e),
    });
    c.conectar();
    SocketFalso.instancias[0].abrir();
    SocketFalso.instancias[0].rechazar(codigo);
    vi.advanceTimersByTime(60000);
    expect(SocketFalso.instancias).toHaveLength(1);
    expect(estados.at(-1)).toMatchObject({ estado: ESTADOS.RECHAZADO, codigoCierre: codigo });
    c.reintentarAhora();
    expect(SocketFalso.instancias).toHaveLength(1);
  });
});
