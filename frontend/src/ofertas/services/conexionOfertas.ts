import type { EventoOfertaCreada, Oferta } from '../types/oferta';

export const ESTADOS = Object.freeze({
  CONECTANDO: 'conectando',
  CONECTADO: 'conectado',
  RECONECTANDO: 'reconectando',
  SIN_RED: 'sin-red',
  RECHAZADO: 'rechazado',
  CERRADO: 'cerrado',
} as const);

export type EstadoConexion = (typeof ESTADOS)[keyof typeof ESTADOS];

export interface CambioDeEstado {
  estado: EstadoConexion;
  intento: number;
  codigoCierre?: number;
  proximoIntentoEn?: number | null;
  eraReconexion?: boolean;
}

export interface OpcionesRetraso {
  base?: number;
  maximo?: number;
  aleatorio?: () => number;
}

export interface SocketMinimo {
  readyState: number;
  onopen: ((ev?: unknown) => void) | null;
  onmessage: ((mensaje: { data: unknown }) => void) | null;
  onerror: ((ev?: unknown) => void) | null;
  onclose: ((ev?: { code?: number }) => void) | null;
  close(codigo?: number, razon?: string): void;
}

export type ConstructorSocket = new (url: string) => SocketMinimo;

export interface VentanaMinima {
  navigator?: { onLine?: boolean };
  addEventListener(tipo: 'online' | 'offline', oyente: () => void): void;
  removeEventListener(tipo: 'online' | 'offline', oyente: () => void): void;
}

export interface OpcionesConexion {
  url: string;
  alRecibirOferta?: (oferta: Oferta) => void;
  alCambiarEstado?: (cambio: CambioDeEstado) => void;
  WebSocketImpl?: ConstructorSocket;
  ventana?: VentanaMinima | null;
  opcionesRetraso?: OpcionesRetraso;
}

export interface ConexionOfertas {
  conectar(): void;
  reintentarAhora(): void;
  cerrar(): void;
}

function esEvento(valor: unknown): valor is EventoOfertaCreada {
  return Boolean(valor) && typeof valor === 'object' && (valor as { ofertaId?: unknown }).ofertaId != null;
}

export function eventoAOferta(evento: unknown): Oferta | null {
  if (!esEvento(evento)) return null;
  return {
    id: evento.ofertaId,
    establecimientoId: evento.establecimientoId ?? null,
    establecimiento: evento.establecimiento ?? '',
    productoId: evento.productoId ?? null,
    producto: evento.producto ?? '',
    precioOferta: evento.precioOferta,
    vigenteHasta: evento.vigenteHasta ?? '',
    creadaEn: evento.creadaEn ?? '',
  };
}

export function calcularRetraso(intento: number, { base = 1000, maximo = 30000, aleatorio = Math.random }: OpcionesRetraso = {}): number {
  const exponencial = Math.min(maximo, base * 2 ** Math.max(0, intento - 1));
  return Math.round(exponencial * (0.8 + aleatorio() * 0.4));
}

export function esRechazoDelServidor(codigo: number | undefined): boolean {
  return codigo === 4401 || codigo === 4403;
}

export function crearConexionOfertas({
  url,
  alRecibirOferta,
  alCambiarEstado,
  WebSocketImpl = globalThis.WebSocket as unknown as ConstructorSocket,
  ventana = typeof window !== 'undefined' ? window : null,
  opcionesRetraso,
}: OpcionesConexion): ConexionOfertas {
  let socket: SocketMinimo | null = null;
  let intento = 0;
  let temporizador: ReturnType<typeof setTimeout> | null = null;
  let detenido = true;
  let yaConectoAlgunaVez = false;

  const avisar = (estado: EstadoConexion, extra: Partial<Omit<CambioDeEstado, 'estado'>> = {}) =>
    alCambiarEstado?.({ estado, intento, ...extra });

  function limpiarTemporizador() {
    if (temporizador) clearTimeout(temporizador);
    temporizador = null;
  }

  function programarReintento() {
    if (detenido) return;
    limpiarTemporizador();
    if (ventana && ventana.navigator && ventana.navigator.onLine === false) {
      avisar(ESTADOS.SIN_RED);
      return; 
    }
    intento += 1;
    const retraso = calcularRetraso(intento, opcionesRetraso);
    avisar(ESTADOS.RECONECTANDO, { proximoIntentoEn: Date.now() + retraso });
    temporizador = setTimeout(abrir, retraso);
  }

  function abrir() {
    limpiarTemporizador();
    if (detenido) return;
    avisar(yaConectoAlgunaVez || intento > 0 ? ESTADOS.RECONECTANDO : ESTADOS.CONECTANDO);
    let nuevo: SocketMinimo;
    try {
      nuevo = new WebSocketImpl(url);
    } catch {
      programarReintento();
      return;
    }
    socket = nuevo;

    nuevo.onopen = () => {
      if (socket !== nuevo) return;
      const eraReconexion = yaConectoAlgunaVez;
      yaConectoAlgunaVez = true;
      intento = 0;
      avisar(ESTADOS.CONECTADO, { eraReconexion });
    };
    nuevo.onmessage = (mensaje) => {
      if (socket !== nuevo) return;
      let datos: unknown;
      try {
        datos = JSON.parse(String(mensaje.data));
      } catch {
        return; 
      }
      const oferta = eventoAOferta(datos);
      if (oferta) alRecibirOferta?.(oferta);
    };
    nuevo.onerror = () => {

    };
    nuevo.onclose = (ev) => {
      if (socket !== nuevo) return;
      socket = null;
      const codigo = ev?.code;
      if (esRechazoDelServidor(codigo)) {
        detenido = true;
        limpiarTemporizador();
        avisar(ESTADOS.RECHAZADO, { codigoCierre: codigo });
        return;
      }
      programarReintento();
    };
  }

  function alVolverRed() {
    if (detenido || (socket && socket.readyState <= 1)) return;
    intento = 0;
    abrir();
  }
  function alPerderRed() {
    if (detenido) return;
    avisar(ESTADOS.SIN_RED);
  }

  return {
    conectar() {
      if (!detenido) return;
      detenido = false;
      intento = 0;
      ventana?.addEventListener('online', alVolverRed);
      ventana?.addEventListener('offline', alPerderRed);
      abrir();
    },
    reintentarAhora() {
      if (detenido) return;
      if (socket && socket.readyState <= 1) return;
      intento = 0;
      abrir();
    },
    cerrar() {
      detenido = true;
      limpiarTemporizador();
      ventana?.removeEventListener('online', alVolverRed);
      ventana?.removeEventListener('offline', alPerderRed);
      const actual = socket;
      socket = null;
      if (actual) actual.close(1000, 'cierre del cliente');
      avisar(ESTADOS.CERRADO);
    },
  };
}
