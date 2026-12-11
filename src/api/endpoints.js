import { solicitar } from './cliente.js';

/*
 * Solo rutas confirmadas en el código de los microservicios (ver README, sección "Rutas").
 * Las rutas públicas no llevan token; las protegidas lo reciben explícitamente.
 */

// usuarios · AuthResource → { token, rol, nombre, establecimientoId }
export const iniciarSesion = (correo, contrasena) =>
  solicitar('/api/auth/login', { metodo: 'POST', cuerpo: { correo, contrasena } });

// catalogo-precios · ProductoResource → [{ id, nombre, presentacion, marca }]
export const buscarProductos = (q, { signal } = {}) => {
  const consulta = q && q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return solicitar(`/api/productos${consulta}`, { signal });
};

// catalogo-precios · ProductoResource → [{ establecimientoId, establecimiento, precio, actualizadoEn }] ordenado por precio
export const preciosDeProducto = (productoId, { signal } = {}) =>
  solicitar(`/api/productos/${encodeURIComponent(productoId)}/precios`, { signal });

// catalogo-precios · EstablecimientoResource → [{ id, nombre, direccion }]
export const listarEstablecimientos = ({ signal } = {}) => solicitar('/api/establecimientos', { signal });

// ofertas · OfertaResource → [{ id, establecimientoId, establecimiento, productoId, producto, precioOferta, vigenteHasta, creadaEn }]
export const ofertasVigentes = ({ signal } = {}) => solicitar('/api/ofertas', { signal });

// ofertas · OfertaResource. Cuerpo NuevaOferta. El establecimiento lo toma de cabeceras que pone el gateway.
export const crearOferta = (token, { productoId, producto, precioOferta, vigenteHasta }) =>
  solicitar('/api/ofertas', { metodo: 'POST', token, cuerpo: { productoId, producto, precioOferta, vigenteHasta } });

// retroalimentacion · ReporteResource. Cuerpo NuevoReporte (rol CONSUMIDOR).
export const crearReporte = (token, datos) =>
  solicitar('/api/reportes', {
    metodo: 'POST',
    token,
    cuerpo: {
      establecimientoId: datos.establecimientoId,
      establecimiento: datos.establecimiento,
      productoId: datos.productoId,
      producto: datos.producto,
      precioPublicado: datos.precioPublicado,
      precioCobrado: datos.precioCobrado,
      comentario: datos.comentario || null,
    },
  });

// retroalimentacion · ReporteResource (rol PROFECO). estado: PENDIENTE | VALIDADO | RECHAZADO | '' (todos)
export const listarReportes = (token, estado, { signal } = {}) =>
  solicitar(`/api/reportes${estado ? `?estado=${encodeURIComponent(estado)}` : ''}`, { token, signal });

export const validarReporte = (token, id) =>
  solicitar(`/api/reportes/${encodeURIComponent(id)}/validar`, { metodo: 'PUT', token });

export const rechazarReporte = (token, id) =>
  solicitar(`/api/reportes/${encodeURIComponent(id)}/rechazar`, { metodo: 'PUT', token });

// sanciones · SancionResource (rol PROFECO) → [{ establecimientoId, reportesValidados, umbral, amonestaciones: [...] }]
export const resumenSanciones = (token, { signal } = {}) =>
  solicitar('/api/sanciones/establecimientos', { token, signal });
