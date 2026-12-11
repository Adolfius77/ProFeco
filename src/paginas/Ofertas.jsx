import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ofertasVigentes } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { ROLES } from '../auth/sesion.js';
import { Cargando, MensajeError, Vacio } from '../componentes/Estados.jsx';
import { EstadoConexion } from '../componentes/EstadoConexion.jsx';
import { formatoFecha, formatoFechaHora, formatoMoneda } from '../util/formato.js';
import { combinarOfertas } from '../util/reglas.js';
import { useCarga } from '../util/useCarga.js';
import { useOfertasEnVivo } from '../ws/OfertasEnVivo.jsx';


export function Ofertas() {
  const { sesion } = useAuth();
  const { nuevas, reconexiones } = useOfertasEnVivo();
  const { datos, error, cargando, recargar } = useCarga(({ signal }) => ofertasVigentes({ signal }), []);

  // Tras una reconexión se recarga la lista para no perder ofertas publicadas mientras no hubo socket
  const ultimaReconexion = useRef(reconexiones);
  useEffect(() => {
    if (reconexiones !== ultimaReconexion.current) {
      ultimaReconexion.current = reconexiones;
      recargar();
    }
  }, [reconexiones, recargar]);

  const ofertas = useMemo(() => combinarOfertas(datos || [], nuevas), [datos, nuevas]);
  const ultimaNueva = nuevas[0];

  return (
    <section className="pagina">
      <div className="pagina__cabeza">
        <h1 tabIndex={-1}>Ofertas vigentes</h1>
        {sesion?.rol === ROLES.ESTABLECIMIENTO && (
          <Link to="/ofertas/nueva" className="boton boton--primario">
            Publicar oferta
          </Link>
        )}
      </div>

      <EstadoConexion detallado />

      {/* Anuncio para lectores de pantalla cuando llega una oferta por WebSocket */}
      <p className="sr-only" aria-live="polite">
        {ultimaNueva ? `Nueva oferta: ${ultimaNueva.producto} en ${ultimaNueva.establecimiento}, ${formatoMoneda(ultimaNueva.precioOferta)}` : ''}
      </p>

      {cargando && !datos && <Cargando texto="Cargando ofertas…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudo cargar la lista de ofertas" />

      {!cargando && !error && ofertas.length === 0 && (
        <Vacio titulo="No hay ofertas vigentes por ahora.">
          <p>Las nuevas ofertas aparecerán aquí automáticamente.</p>
        </Vacio>
      )}

      {ofertas.length > 0 && (
        <ul className="lista-tarjetas lista-tarjetas--rejilla">
          {ofertas.map((o) => (
            <li key={o.id} className={`tarjeta oferta ${o.nueva ? 'oferta--nueva' : ''}`}>
              {o.nueva && <span className="etiqueta etiqueta--acento oferta__nueva">Nueva</span>}
              <h2 className="tarjeta__titulo">{o.producto}</h2>
              <p className="oferta__precio">{formatoMoneda(o.precioOferta)}</p>
              <p className="oferta__tienda">{o.establecimiento}</p>
              <p className="texto-tenue">
                Vigente hasta {formatoFecha(o.vigenteHasta)}
                {o.creadaEn && <> · publicada {formatoFechaHora(o.creadaEn)}</>}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
