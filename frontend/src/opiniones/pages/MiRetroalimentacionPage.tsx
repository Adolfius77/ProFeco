import { Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora, formatoMoneda } from '@/common/utils/formatters';
import { useReportesDeMiTienda } from '@/reportes/hooks/useReportesDeMiTienda';
import { useSesion } from '@/usuarios/context/AuthContext';
import { Estrellas } from '../components/Estrellas';
import { useRetroalimentacionTienda } from '../hooks/useRetroalimentacionTienda';

const NOMBRE_ESTADO: Record<string, string> = { PENDIENTE: 'Pendiente', VALIDADO: 'Validado', RECHAZADO: 'Rechazado' };

export function MiRetroalimentacionPage() {
  const sesion = useSesion();
  const r = useRetroalimentacionTienda();
  const inconsistencias = useReportesDeMiTienda();

  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Retroalimentación de mis clientes</h1>
      <p className="entrada">
        Lo que los consumidores opinan de <strong>{sesion.nombre || 'tu establecimiento'}</strong>, las inconsistencias de precio que
        reportaron y lo que les gustaría que ofrecieras.
      </p>

      <h2>Calificaciones y comentarios</h2>
      {r.cargandoResumen && !r.resumen && <Cargando texto="Cargando calificaciones…" />}
      <MensajeError error={r.errorResumen} alReintentar={r.recargarResumen} titulo="No se pudieron cargar las calificaciones" />
      {r.resumen && r.resumen.total === 0 && <Vacio titulo="Todavía no tienes calificaciones." />}
      {r.resumen && r.resumen.total > 0 && (
        <>
          <p className="resumen-calificacion">
            <Estrellas valor={r.resumen.promedio ?? 0} /> <strong>{r.resumen.promedio}</strong> de 5 · {r.resumen.total}{' '}
            {r.resumen.total === 1 ? 'calificación' : 'calificaciones'}
          </p>
          <ul className="lista-tarjetas">
            {r.resumen.calificaciones.map((c) => (
              <li key={c.id} className="tarjeta">
                <p>
                  <Estrellas valor={c.estrellas} />
                </p>
                {c.comentario && <p className="reporte__comentario">“{c.comentario}”</p>}
                <p className="texto-tenue">
                  {c.autor} · {formatoFechaHora(c.creadaEn)}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}

      <h2>Inconsistencias reportadas</h2>
      {inconsistencias.cargando && !inconsistencias.reportes && <Cargando texto="Cargando reportes…" />}
      <MensajeError error={inconsistencias.error} alReintentar={inconsistencias.recargar} titulo="No se pudieron cargar los reportes" />
      {inconsistencias.reportes?.length === 0 && <Vacio titulo="Nadie ha reportado inconsistencias en tus precios." />}
      {inconsistencias.reportes && inconsistencias.reportes.length > 0 && (
        <ul className="lista-tarjetas">
          {inconsistencias.reportes.map((rep) => (
            <li key={rep.id} className="tarjeta">
              <div className="tarjeta__cabeza">
                <h3 className="tarjeta__titulo">{rep.producto}</h3>
                <span className={`etiqueta etiqueta--estado-${rep.estado.toLowerCase()}`}>{NOMBRE_ESTADO[rep.estado] ?? rep.estado}</span>
              </div>
              <p>
                Publicado {formatoMoneda(rep.precioPublicado)} · cobrado <span className="texto-peligro">{formatoMoneda(rep.precioCobrado)}</span>
              </p>
              {rep.comentario && <p className="reporte__comentario">“{rep.comentario}”</p>}
              <p className="texto-tenue">{formatoFechaHora(rep.creadoEn)}</p>
            </li>
          ))}
        </ul>
      )}

      <h2>Wishlist de tus clientes</h2>
      {r.cargandoSugerencias && !r.sugerencias && <Cargando texto="Cargando wishlist…" />}
      <MensajeError error={r.errorSugerencias} alReintentar={r.recargarSugerencias} titulo="No se pudo cargar la wishlist" />
      {r.sugerencias?.length === 0 && <Vacio titulo="Todavía no hay sugerencias para tu tienda." />}
      {r.sugerencias && r.sugerencias.length > 0 && (
        <ul className="lista-tarjetas">
          {r.sugerencias.map((s) => (
            <li key={s.id} className="tarjeta">
              <p>{s.descripcion}</p>
              <p className="texto-tenue">
                {s.autor} · {formatoFechaHora(s.creadaEn)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
