const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
const fechaCorta = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
const fechaHora = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export function formatoMoneda(valor: number | string | null | undefined): string {
  const n = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(n) ? moneda.format(n) : '—';
}

export function formatoFecha(isoFecha: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoFecha || '');
  if (!m) return isoFecha || '—';
  return fechaCorta.format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

export function formatoFechaHora(isoFechaHora: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(isoFechaHora || '');
  if (!m) return isoFechaHora || '—';
  return fechaHora.format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]), Number(m[5])));
}

export function hoyIso(ahora = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${ahora.getFullYear()}-${p(ahora.getMonth() + 1)}-${p(ahora.getDate())}`;
}
