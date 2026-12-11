/*
 * Conexión al WebSocket /ws/ofertas con reconexión automática (backoff exponencial con variación).
 * El servicio de notificaciones envía el JSON del evento OfertaCreada:
 *   { eventoId, ofertaId, establecimientoId, establecimiento, productoId, producto, precioOferta, vigenteHasta, creadaEn }
 */

export const ESTADOS = Object.freeze({
  CONECTANDO: 'conectando',
  CONECTADO: 'conectado',
  RECONECTANDO: 'reconectando',
  SIN_RED: 'sin-red',
  CERRADO: 'cerrado',
});

/** Convierte el evento OfertaCreada a la misma forma que OfertaDTO (GET /api/ofertas). */
export function eventoAOferta(evento) {
  if (!evento || typeof evento !== 'object' || evento.ofertaId == null) return null;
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

export function calcularRetraso(intento, { base = 1000, maximo = 30000, aleatorio = Math.random } = {}) {
  const exponencial = Math.min(maximo, base * 2 ** Math.max(0, intento - 1));
  // ±20 % para que muchos clientes no reconecten al mismo tiempo
  return Math.round(exponencial * (0.8 + aleatorio() * 0.4));
}

export function crearConexionOfertas({
  url,
  alRecibirOferta,
  alCambiarEstado,
  WebSocketImpl = globalThis.WebSocket,
  ventana = typeof window !== 'undefined' ? window : null,
  opcionesRetraso,
}) {
  let socket = null;
  let intento = 0;
  let temporizador = null;
  let detenido = true;
  let yaConectoAlgunaVez = false;

  const avisar = (estado, extra = {}) => alCambiarEstado?.({ estado, intento, ...extra });

  function limpiarTemporizador() {
    if (temporizador) clearTimeout(temporizador);
    temporizador = null;
  }

  function programarReintento() {
    if (detenido) return;
    limpiarTemporizador();
    if (ventana && ventana.navigator && ventana.navigator.onLine === false) {
      avisar(ESTADOS.SIN_RED);
      return; // se reintenta en el evento 'online'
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
    let nuevo;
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
      let datos;
      try {
        datos = JSON.parse(mensaje.data);
      } catch {
        return; // mensaje no JSON: se ignora
      }
      const oferta = eventoAOferta(datos);
      if (oferta) alRecibirOferta?.(oferta);
    };
    nuevo.onerror = () => {
      /* el cierre llega después en onclose */
    };
    nuevo.onclose = () => {
      if (socket !== nuevo) return;
      socket = null;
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
