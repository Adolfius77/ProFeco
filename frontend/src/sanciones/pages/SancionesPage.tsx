import { Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora } from '@/common/utils/formatters';
import { useSanciones } from '../hooks/useSanciones';

export function SancionesPage() {
  const { resumen, cargando, error, recargar, nombreDe } = useSanciones();

  return (
    <section className="pagina">
      <div className="pagina__cabeza">
        <h1 tabIndex={-1}>Sanciones por establecimiento</h1>
        <button type="button" className="boton boton--secundario boton--chico" onClick={recargar} disabled={cargando}>
          Actualizar
        </button>
      </div>
      <p className="entrada">Se registra una amonestación cuando un establecimiento acumula el umbral de reportes validados.</p>

      {cargando && !resumen && <Cargando texto="Cargando sanciones…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudo cargar el resumen de sanciones" />
      {!error && resumen?.length === 0 && <Vacio titulo="Ningún establecimiento tiene reportes validados todavía." />}

      {!error && resumen && resumen.length > 0 && (
        <ul className="lista-tarjetas">
          {resumen.map((r) => {
            const avance = r.umbral > 0 ? Math.min(100, Math.round(((r.reportesValidados % r.umbral) / r.umbral) * 100)) : 0;
            return (
              <li key={r.establecimientoId} className="tarjeta">
                <div className="tarjeta__cabeza">
                  <div>
                    <h2 className="tarjeta__titulo">{nombreDe(r.establecimientoId)}</h2>
                    <p className="texto-tenue">
                      {r.reportesValidados} {r.reportesValidados === 1 ? 'reporte validado' : 'reportes validados'} · umbral {r.umbral}
                    </p>
                  </div>
                  <span className={`etiqueta ${r.amonestaciones.length ? 'etiqueta--peligro' : 'etiqueta--neutra'}`}>
                    {r.amonestaciones.length} {r.amonestaciones.length === 1 ? 'amonestación' : 'amonestaciones'}
                  </span>
                </div>
                {r.umbral > 0 && (
                  <div className="progreso">
                    <label className="texto-tenue" htmlFor={`progreso-${r.establecimientoId}`}>
                      Hacia la siguiente amonestación
                    </label>
                    <progress id={`progreso-${r.establecimientoId}`} max={r.umbral} value={r.reportesValidados % r.umbral}>
                      {avance}%
                    </progress>
                  </div>
                )}
                {r.amonestaciones.length > 0 && (
                  <ul className="amonestaciones">
                    {r.amonestaciones.map((a) => (
                      <li key={a.id}>
                        <span>{a.motivo}</span>
                        <span className="texto-tenue">
                          {formatoFechaHora(a.registradaEn)} · {a.reportesAcumulados} reportes
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
