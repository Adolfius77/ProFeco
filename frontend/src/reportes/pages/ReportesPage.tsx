import { useState } from 'react';
import { Aviso, Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora, formatoMoneda } from '@/common/utils/formatters';
import { useReportes } from '../hooks/useReportes';
import { useRevisarReporte } from '../hooks/useRevisarReporte';
import type { EstadoReporte } from '../types/reporte';

type Filtro = EstadoReporte | '';

const NOMBRE_ESTADO: Record<EstadoReporte, string> = { PENDIENTE: 'Pendiente', VALIDADO: 'Validado', RECHAZADO: 'Rechazado' };

const FILTROS: { valor: Filtro; texto: string }[] = [
  { valor: 'PENDIENTE', texto: 'Pendientes' },
  { valor: 'VALIDADO', texto: 'Validados' },
  { valor: 'RECHAZADO', texto: 'Rechazados' },
  { valor: '', texto: 'Todos' },
];

export function ReportesPage() {
  const [estado, setEstado] = useState<Filtro>('PENDIENTE');
  const { reportes, cargando, error, recargar } = useReportes(estado);
  const { procesando, resultado, revisar, limpiarResultado } = useRevisarReporte(recargar);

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
        <Aviso tipo={resultado.tipo} alCerrar={limpiarResultado}>
          {resultado.texto}
        </Aviso>
      )}

      {cargando && !reportes && <Cargando texto="Cargando reportes…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudieron cargar los reportes" />
      {!error && reportes?.length === 0 && <Vacio titulo="No hay reportes con este estado." />}

      {!error && reportes && reportes.length > 0 && (
        <ul className="lista-tarjetas">
          {reportes.map((r) => {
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
                    <button type="button" className="boton boton--primario boton--chico" disabled={procesando != null} onClick={() => revisar(r, 'validar')}>
                      {procesando === r.id ? 'Procesando…' : 'Validar'}
                    </button>
                    <button type="button" className="boton boton--peligro boton--chico" disabled={procesando != null} onClick={() => revisar(r, 'rechazar')}>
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
