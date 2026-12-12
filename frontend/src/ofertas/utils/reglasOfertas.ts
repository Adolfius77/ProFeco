import type { Errores } from '@/common/types/comunes';
import { hoyIso } from '@/common/utils/formatters';
import type { Oferta } from '../types/oferta';


export interface FormularioOferta {
  productoId: string;
  precioOferta: string;
  vigenteHasta: string;
}

export function ofertaVigente(oferta: Pick<Oferta, 'vigenteHasta'>, hoy = hoyIso()): boolean {
  return typeof oferta.vigenteHasta === 'string' && oferta.vigenteHasta.slice(0, 10) >= hoy;
}

export function validarOferta(
  { productoId, precioOferta, vigenteHasta }: FormularioOferta,
  hoy = hoyIso(),
): Errores<keyof FormularioOferta> {
  const errores: Errores<keyof FormularioOferta> = {};
  if (!productoId) errores.productoId = 'Elige un producto.';
  const precio = Number(precioOferta);
  if (precioOferta === '' || !Number.isFinite(precio) || precio <= 0) errores.precioOferta = 'El precio debe ser mayor a cero.';
  else if (!/^\d+(\.\d{1,2})?$/.test(String(precioOferta))) errores.precioOferta = 'Usa máximo dos decimales.';
  if (!vigenteHasta) errores.vigenteHasta = 'Indica hasta cuándo es válida.';
  else if (vigenteHasta < hoy) errores.vigenteHasta = 'La vigencia debe ser hoy o una fecha futura.';
  return errores;
}

export type OfertaEnLista<T extends Pick<Oferta, 'id' | 'vigenteHasta' | 'creadaEn'> = Oferta> = T & { nueva: boolean };

export function combinarOfertas<T extends Pick<Oferta, 'id' | 'vigenteHasta' | 'creadaEn'>>(
  delApi: T[] = [],
  enVivo: T[] = [],
  hoy = hoyIso(),
): OfertaEnLista<T>[] {
  const porId = new Map<T['id'], OfertaEnLista<T>>();
  for (const o of delApi) porId.set(o.id, { ...o, nueva: false });
  for (const o of enVivo) if (!porId.has(o.id)) porId.set(o.id, { ...o, nueva: true });
  return (
    [...porId.values()]
      .filter((o) => ofertaVigente(o, hoy))
      .sort((a, b) => Number(b.nueva) - Number(a.nueva) || String(b.creadaEn).localeCompare(String(a.creadaEn)))
  );
}
