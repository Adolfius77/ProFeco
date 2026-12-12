import type { FormEvent } from 'react';
import { atributosDeCampo, Campo } from '@/common/components/Campo';
import { Aviso, Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora } from '@/common/utils/formatters';
import { useEstablecimientos } from '@/catalogo/hooks/useEstablecimientos';
import { Estrellas } from '../components/Estrellas';
import { SelectorEstrellas } from '../components/SelectorEstrellas';
import { useCalificar } from '../hooks/useCalificar';
import { useMisSugerencias } from '../hooks/useMisSugerencias';
import { useResumenCalificaciones } from '../hooks/useResumenCalificaciones';
import { useSugerir } from '../hooks/useSugerir';

export function OpinarPage() {
  const { establecimientos, cargando: cargandoTiendas, error: errorTiendas, nombreDe } = useEstablecimientos();
  const calificar = useCalificar(nombreDe);
  const mias = useMisSugerencias();
  const sugerir = useSugerir(nombreDe, mias.recargar);
  const tiendaElegida = calificar.form.establecimientoId ? Number(calificar.form.establecimientoId) : null;
  const { resumen } = useResumenCalificaciones(tiendaElegida, calificar.creada?.id ?? 0);

  const handleCalificar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const campo = await calificar.enviar();
    if (campo) document.getElementById(campo === 'establecimientoId' ? 'cal-establecimiento' : campo)?.focus();
  };

  const handleSugerir = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const campo = await sugerir.enviar();
    if (campo) document.getElementById(campo === 'establecimientoId' ? 'sug-establecimiento' : 'sug-descripcion')?.focus();
  };

  const opcionesTiendas = (establecimientos ?? []).map((t) => (
    <option key={t.id} value={t.id}>
      {t.nombre}
    </option>
  ));

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Opinar sobre una tienda</h1>
      <p className="entrada">Califica tu experiencia o dile a una tienda qué te gustaría que vendiera.</p>

      {cargandoTiendas && <Cargando texto="Cargando establecimientos…" />}
      <MensajeError error={errorTiendas} titulo="No se pudieron cargar los establecimientos" />

      <h2>Calificar y comentar</h2>
      {calificar.creada && (
        <Aviso tipo="exito" alCerrar={calificar.cerrarAviso}>
          Gracias. Calificaste a {calificar.creada.establecimiento} con {calificar.creada.estrellas} de 5.
        </Aviso>
      )}
      <form className="formulario tarjeta" onSubmit={handleCalificar} noValidate>
        <Campo id="cal-establecimiento" etiqueta="Establecimiento" error={calificar.errores.establecimientoId}>
          <select
            {...atributosDeCampo('cal-establecimiento', calificar.errores.establecimientoId)}
            value={calificar.form.establecimientoId}
            onChange={(e) => calificar.asignar({ establecimientoId: e.target.value })}
          >
            <option value="">Elige un establecimiento…</option>
            {opcionesTiendas}
          </select>
        </Campo>
        {resumen && (
          <p className="texto-tenue">
            {resumen.promedio === null ? (
              'Todavía nadie la ha calificado.'
            ) : (
              <>
                Promedio <Estrellas valor={resumen.promedio} /> {resumen.promedio} de 5 con {resumen.total}{' '}
                {resumen.total === 1 ? 'calificación' : 'calificaciones'}
              </>
            )}
          </p>
        )}
        <SelectorEstrellas valor={calificar.form.estrellas} alCambiar={(n) => calificar.asignar({ estrellas: n })} error={calificar.errores.estrellas} />
        <Campo id="comentario" etiqueta="Comentario (opcional)" error={calificar.errores.comentario}>
          <textarea
            {...atributosDeCampo('comentario', calificar.errores.comentario)}
            rows={3}
            maxLength={500}
            value={calificar.form.comentario}
            onChange={(e) => calificar.asignar({ comentario: e.target.value })}
          />
        </Campo>
        {calificar.errorMensaje && (
          <p className="campo__error" role="alert">
            {calificar.errorMensaje}
          </p>
        )}
        <button type="submit" className="boton boton--primario boton--ancho" disabled={calificar.enviando}>
          {calificar.enviando ? 'Enviando…' : 'Enviar calificación'}
        </button>
      </form>

      <h2>Mi wishlist</h2>
      {sugerir.creada && (
        <Aviso tipo="exito" alCerrar={sugerir.cerrarAviso}>
          Le hicimos llegar tu sugerencia a {sugerir.creada.establecimiento}.
        </Aviso>
      )}
      <form className="formulario tarjeta" onSubmit={handleSugerir} noValidate>
        <Campo id="sug-establecimiento" etiqueta="Establecimiento" error={sugerir.errores.establecimientoId}>
          <select
            {...atributosDeCampo('sug-establecimiento', sugerir.errores.establecimientoId)}
            value={sugerir.form.establecimientoId}
            onChange={(e) => sugerir.asignar({ establecimientoId: e.target.value })}
          >
            <option value="">Elige un establecimiento…</option>
            {opcionesTiendas}
          </select>
        </Campo>
        <Campo id="sug-descripcion" etiqueta="¿Qué producto o servicio te gustaría?" error={sugerir.errores.descripcion}>
          <textarea
            {...atributosDeCampo('sug-descripcion', sugerir.errores.descripcion)}
            rows={2}
            maxLength={300}
            value={sugerir.form.descripcion}
            onChange={(e) => sugerir.asignar({ descripcion: e.target.value })}
          />
        </Campo>
        {sugerir.errorMensaje && (
          <p className="campo__error" role="alert">
            {sugerir.errorMensaje}
          </p>
        )}
        <button type="submit" className="boton boton--primario boton--ancho" disabled={sugerir.enviando}>
          {sugerir.enviando ? 'Enviando…' : 'Agregar a la wishlist'}
        </button>
      </form>

      {mias.cargando && !mias.sugerencias && <Cargando texto="Cargando tu wishlist…" />}
      <MensajeError error={mias.error} alReintentar={mias.recargar} titulo="No se pudo cargar tu wishlist" />
      {mias.sugerencias?.length === 0 && <Vacio titulo="Todavía no has sugerido nada." />}
      {mias.sugerencias && mias.sugerencias.length > 0 && (
        <ul className="lista-tarjetas">
          {mias.sugerencias.map((s) => (
            <li key={s.id} className="tarjeta">
              <p>{s.descripcion}</p>
              <p className="texto-tenue">
                {s.establecimiento} · {formatoFechaHora(s.creadaEn)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
