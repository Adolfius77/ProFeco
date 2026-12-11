import { listarEstablecimientos, resumenSanciones } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Cargando, MensajeError, Vacio } from '../componentes/Estados.jsx';
import { formatoFechaHora } from '../util/formato.js';
import { useCarga } from '../util/useCarga.js';

export function Sanciones() {
  const { sesion } = useAuth();
  const resumen = useCarga(({ signal }) => resumenSanciones(sesion.token, { signal }), [sesion.token]);
  // Sanciones solo conoce el id del establecimiento; el nombre sale del catálogo (si falla, se muestra el id)
  const establecimientos = useCarga(({ signal }) => listarEstablecimientos({ signal }), []);
  const nombres = new Map((establecimientos.datos || []).map((e) => [e.id, e.nombre]));

  return (
    <section className="pagina">
      <div className="pagina__cabeza">
        <h1 tabIndex={-1}>Sanciones por establecimiento</h1>
        <button type="button" className="boton boton--secundario boton--chico" onClick={resumen.recargar} disabled={resumen.cargando}>
          Actualizar
        </button>
      </div>
      <p className="entrada">Se registra una amonestación cuando un establecimiento acumula el umbral de reportes validados.</p>

      {resumen.cargando && !resumen.datos && <Cargando texto="Cargando sanciones…" />}
      <MensajeError error={resumen.error} alReintentar={resumen.recargar} titulo="No se pudo cargar el resumen de sanciones" />
      {!resumen.error && resumen.datos?.length === 0 && <Vacio titulo="Ningún establecimiento tiene reportes validados todavía." />}

      {!resumen.error && resumen.datos?.length > 0 && (
        <ul className="lista-tarjetas">
          {resumen.datos.map((r) => {
            const avance = r.umbral > 0 ? Math.min(100, Math.round(((r.reportesValidados % r.umbral) / r.umbral) * 100)) : 0;
            return (
              <li key={r.establecimientoId} className="tarjeta">
                <div className="tarjeta__cabeza">
                  <div>
                    <h2 className="tarjeta__titulo">{nombres.get(r.establecimientoId) || `Establecimiento #${r.establecimientoId}`}</h2>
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
