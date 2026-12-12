import { formatoFecha, formatoFechaHora, formatoMoneda } from '@/common/utils/formatters';
import type { OfertaEnLista } from '../utils/reglasOfertas';

export function TarjetaOferta({ oferta }: { oferta: OfertaEnLista }) {
  return (
    <li className={`tarjeta oferta ${oferta.nueva ? 'oferta--nueva' : ''}`}>
      {oferta.nueva && <span className="etiqueta etiqueta--acento oferta__nueva">Nueva</span>}
      <h2 className="tarjeta__titulo">{oferta.producto}</h2>
      <p className="oferta__precio">{formatoMoneda(oferta.precioOferta)}</p>
      <p className="oferta__tienda">{oferta.establecimiento}</p>
      <p className="texto-tenue">
        Vigente hasta {formatoFecha(oferta.vigenteHasta)}
        {oferta.creadaEn && <> · publicada {formatoFechaHora(oferta.creadaEn)}</>}
      </p>
    </li>
  );
}
