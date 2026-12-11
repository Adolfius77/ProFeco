const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const fechaCorta = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
const fechaHora = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function formatoMoneda(valor) {
  const n = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(n) ? moneda.format(n) : '—';
}

/** "2026-12-31" (LocalDate) → fecha local sin corrimiento por zona horaria. */
export function formatoFecha(isoFecha) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoFecha || '');
  if (!m) return isoFecha || '—';
  return fechaCorta.format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

/** "2026-12-11T10:15:30.123" (LocalDateTime, sin zona) → se interpreta como hora local. */
export function formatoFechaHora(isoFechaHora) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(isoFechaHora || '');
  if (!m) return isoFechaHora || '—';
  return fechaHora.format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])));
}

/** Fecha local de hoy como "AAAA-MM-DD" (para <input type="date" min>). */
export function hoyIso(ahora = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}`;
}

export function ofertaVigente(oferta, hoy = hoyIso()) {
  return typeof oferta.vigenteHasta === 'string' && oferta.vigenteHasta.slice(0, 10) >= hoy;
}
