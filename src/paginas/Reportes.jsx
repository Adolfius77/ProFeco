import { useState } from 'react';
import { listarReportes, rechazarReporte, validarReporte } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Aviso, Cargando, MensajeError, Vacio } from '../componentes/Estados.jsx';
import { formatoFechaHora, formatoMoneda } from '../util/formato.js';
import { useCarga } from '../util/useCarga.js';

const NOMBRE_ESTADO = { PENDIENTE: 'Pendiente', VALIDADO: 'Validado', RECHAZADO: 'Rechazado' };

const FILTROS = [
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'VALIDADO', texto: 'Validados' },
  { valor: 'RECHAZADO', texto: 'Rechazados' },
  { valor: '', texto: 'Todos' },
];

export function Reportes() {
  const { sesion } = useAuth();
  const [estado, setEstado] = useState('PENDIENTE');
  const { datos, error, cargando, recargar } = useCarga(({ signal }) => listarReportes(sesion.token, estado, { signal }), [estado, sesion.token]);
  const [procesando, setProcesando] = useState(null);
  const [resultado, setResultado] = useState(null);

  const actuar = async (reporte, accion) => {
    setProcesando(reporte.id);
    setResultado(null);
    try {
      const r = accion === 'validar' ? await validarReporte(sesion.token, reporte.id) : await rechazarReporte(sesion.token, reporte.id);
      setResultado({ tipo: 'exito', texto: `Reporte #${r.id} ${accion === 'validar' ? 'validado' : 'rechazado'}.` });
      recargar();
    } catch (err) {
      setResultado({ tipo: 'error', texto: `No se pudo actualizar el reporte #${reporte.id}: ${err.message}` });
      if (err.estado === 409) recargar();
    } finally {
      setProcesando(null);
    }
  };

  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Reportes de consumidores</h1>
      <p className="entrada">Validar un reporte lo envía al servicio de sanciones; rechazarlo no cuenta para amonestaciones.</p>

      <fieldset className="filtros">
        <legend className="sr-only">Filtrar por estado</legend>
        {FILTROS.map((f) => (
          <label key={f.valor || 'todos'} className={`filtro ${estado === f.valor ? 'filtro--activo' : ''}`}>
            <input type="radio" name="estado" value={f.valor} checked={estado === f.valor} onChange={() => setEstado(f.valor)} />
            {f.texto}
          </label>
        ))}
      </fieldset>

      {resultado && (
        <Aviso tipo={resultado.tipo} alCerrar={() => setResultado(null)}>
          {resultado.texto}
        </Aviso>
      )}

      {cargando && !datos && <Cargando texto="Cargando reportes…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudieron cargar los reportes" />
      {!error && datos?.length === 0 && <Vacio titulo="No hay reportes con este estado." />}

      {!error && datos?.length > 0 && (
        <ul className="lista-tarjetas">
          {datos.map((r) => {
            const diferencia = Number(r.precioCobrado) - Number(r.precioPublicado);
            return (
              <li key={r.id} className="tarjeta reporte">
                <div className="tarjeta__cabeza">
                  <div>
                    <h2 className="tarjeta__titulo">
                      #{r.id} · {r.producto}
                    </h2>
                    <p className="texto-tenue">
                      {r.establecimiento} · {formatoFechaHora(r.creadoEn)} · por {r.reportadoPor}
                    </p>
                  </div>
                  <span className={`etiqueta etiqueta--estado-${r.estado.toLowerCase()}`}>{NOMBRE_ESTADO[r.estado] || r.estado}</span>
                </div>
                <dl className="reporte__datos">
                  <div>
                    <dt>Publicado</dt>
                    <dd>{formatoMoneda(r.precioPublicado)}</dd>
                  </div>
                  <div>
                    <dt>Cobrado</dt>
                    <dd>{formatoMoneda(r.precioCobrado)}</dd>
                  </div>
                  <div>
                    <dt>Diferencia</dt>
                    <dd className={diferencia > 0 ? 'texto-peligro' : ''}>
                      {diferencia > 0 ? '+' : ''}
                      {formatoMoneda(diferencia)}
                    </dd>
                  </div>
                </dl>
                {r.comentario && <p className="reporte__comentario">“{r.comentario}”</p>}
                {r.validadoPor && (
                  <p className="texto-tenue">
                    Revisado por {r.validadoPor} · {formatoFechaHora(r.validadoEn)}
                  </p>
                )}
                {r.estado === 'PENDIENTE' && (
                  <div className="acciones">
                    <button type="button" className="boton boton--primario boton--chico" disabled={procesando != null} onClick={() => actuar(r, 'validar')}>
                      {procesando === r.id ? 'Procesando…' : 'Validar'}
                    </button>
                    <button type="button" className="boton boton--peligro boton--chico" disabled={procesando != null} onClick={() => actuar(r, 'rechazar')}>
                      Rechazar
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
