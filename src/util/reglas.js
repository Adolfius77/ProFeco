import { hoyIso, ofertaVigente } from './formato.js';

/* Reglas puras (sin React), reflejan las validaciones de los microservicios. */

export function validarOferta({ productoId, precioOferta, vigenteHasta }, hoy = hoyIso()) {
  const errores = {};
  if (!productoId) errores.productoId = 'Elige un producto.';
  const precio = Number(precioOferta);
  if (precioOferta === '' || !Number.isFinite(precio) || precio <= 0) errores.precioOferta = 'El precio debe ser mayor a cero.';
  else if (!/^\d+(\.\d{1,2})?$/.test(String(precioOferta))) errores.precioOferta = 'Usa máximo dos decimales.';
  if (!vigenteHasta) errores.vigenteHasta = 'Indica hasta cuándo es válida.';
  else if (vigenteHasta < hoy) errores.vigenteHasta = 'La vigencia debe ser hoy o una fecha futura.';
  return errores;
}

export function validarFormularioReporte(f) {
  const errores = {};
  if (!f.productoId) errores.productoId = 'Elige el producto.';
  if (!f.establecimientoId) errores.establecimientoId = 'Elige el establecimiento.';
  const pub = Number(f.precioPublicado);
  const cob = Number(f.precioCobrado);
  if (f.precioPublicado === '' || !(pub > 0)) errores.precioPublicado = 'Debe ser mayor a cero.';
  if (f.precioCobrado === '' || !(cob > 0)) errores.precioCobrado = 'Debe ser mayor a cero.';
  if (!errores.precioPublicado && !errores.precioCobrado && pub === cob) {
    errores.precioCobrado = 'Es igual al precio publicado; no hay inconsistencia que reportar.';
  }
  return errores;
}

/** Une la lista del API con las llegadas por WebSocket, sin duplicados y solo vigentes. */
export function combinarOfertas(delApi = [], enVivo = [], hoy = hoyIso()) {
  const porId = new Map();
  for (const o of delApi) porId.set(o.id, { ...o, nueva: false });
  for (const o of enVivo) if (!porId.has(o.id)) porId.set(o.id, { ...o, nueva: true });
  return [...porId.values()]
    .filter((o) => ofertaVigente(o, hoy))
    // Las recibidas en vivo van primero: son las más recientes aunque los relojes de los servicios difieran
    .sort((a, b) => Number(b.nueva) - Number(a.nueva) || String(b.creadaEn).localeCompare(String(a.creadaEn)));
}
