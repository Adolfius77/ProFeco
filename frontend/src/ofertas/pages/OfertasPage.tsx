import { Link } from 'react-router-dom';
import { Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoMoneda } from '@/common/utils/formatters';
import { useAuth } from '@/usuarios/context/AuthContext';
import { ROLES } from '@/usuarios/utils/sesion';
import { EstadoConexion } from '../components/EstadoConexion';
import { TarjetaOferta } from '../components/TarjetaOferta';
import { useOfertas } from '../hooks/useOfertas';

export function OfertasPage() {
  const { sesion } = useAuth();
  const { ofertas, ultimaNueva, cargando, cargoAlgunaVez, error, recargar } = useOfertas();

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

      {sesion?.rol === ROLES.CONSUMIDOR && <EstadoConexion detallado />}

      <p className="sr-only" aria-live="polite">
        {ultimaNueva ? `Nueva oferta: ${ultimaNueva.producto} en ${ultimaNueva.establecimiento}, ${formatoMoneda(ultimaNueva.precioOferta)}` : ''}
      </p>

      {cargando && !cargoAlgunaVez && <Cargando texto="Cargando ofertas…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudo cargar la lista de ofertas" />

      {!cargando && !error && ofertas.length === 0 && (
        <Vacio titulo="No hay ofertas vigentes por ahora.">
          <p>Las nuevas ofertas aparecerán aquí automáticamente.</p>
        </Vacio>
      )}

      {ofertas.length > 0 && (
        <ul className="lista-tarjetas lista-tarjetas--rejilla">
          {ofertas.map((o) => (
            <TarjetaOferta key={o.id} oferta={o} />
          ))}
        </ul>
      )}
    </section>
  );
}
