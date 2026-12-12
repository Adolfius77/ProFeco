import type { FormEvent } from 'react';
import { atributosDeCampo, Campo } from '@/common/components/Campo';
import { Aviso, Cargando, MensajeError } from '@/common/components/Estados';
import { formatoMoneda } from '@/common/utils/formatters';
import { useNuevoReporte } from '../hooks/useNuevoReporte';
import type { FormularioReporte } from '../utils/reglasReportes';

export function NuevoReportePage() {
  const {
    catalogo,
    precios,
    form,
    errores,
    asignar,
    elegirProducto,
    elegirEstablecimiento,
    enviar,
    enviando,
    errorMensaje,
    creado,
    cerrarAviso,
  } = useNuevoReporte();

  const atributos = (id: keyof FormularioReporte) => atributosDeCampo(id, errores[id]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const campoConError = await enviar();
    if (campoConError) document.getElementById(campoConError)?.focus();
  };

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Reportar un precio</h1>
      <p className="entrada">¿Te cobraron distinto al precio publicado? Repórtalo para que ProFeCo lo revise.</p>

      {creado && (
        <Aviso tipo="exito" alCerrar={cerrarAviso}>
          Reporte #{creado.id} enviado: {creado.producto} en {creado.establecimiento}. Estado: <strong>pendiente de revisión</strong>.
        </Aviso>
      )}

      {catalogo.cargando && <Cargando texto="Cargando catálogo…" />}
      <MensajeError error={catalogo.error} alReintentar={catalogo.recargar} titulo="No se pudo cargar el catálogo" />

      {catalogo.productos && (
        <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
          <Campo id="productoId" etiqueta="Producto" error={errores.productoId}>
            <select
              {...atributos('productoId')}
              value={form.productoId}
              onChange={elegirProducto}
            >
              <option value="">Elige un producto…</option>
              {catalogo.productos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                  {p.presentacion ? ` (${p.presentacion})` : ''}
                </option>
              ))}
            </select>
          </Campo>

          <Campo
            id="establecimientoId"
            etiqueta="Establecimiento"
            error={errores.establecimientoId}
            ayuda={form.productoId && precios.precios?.length === 0 ? 'Ningún establecimiento publica precio de este producto.' : null}
          >
            <select
              {...atributos('establecimientoId')}
              value={form.establecimientoId}
              onChange={elegirEstablecimiento}
              disabled={!form.productoId || precios.cargando || !precios.precios?.length}
            >
              <option value="">{form.productoId && precios.cargando ? 'Cargando…' : 'Elige un establecimiento…'}</option>
              {(precios.precios || []).map((p) => (
                <option key={p.establecimientoId} value={p.establecimientoId}>
                  {p.establecimiento} · publica {formatoMoneda(p.precio)}
                </option>
              ))}
            </select>
          </Campo>
          {form.productoId && <MensajeError error={precios.error} alReintentar={precios.recargar} titulo="No se pudieron cargar los establecimientos" />}

          <div className="campo-doble">
            <Campo id="precioPublicado" etiqueta="Precio publicado (MXN)" error={errores.precioPublicado}>
              <input
                {...atributos('precioPublicado')}
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={form.precioPublicado}
                onChange={(e) => asignar({ precioPublicado: e.target.value })}
              />
            </Campo>
            <Campo id="precioCobrado" etiqueta="Precio que te cobraron (MXN)" error={errores.precioCobrado}>
              <input
                {...atributos('precioCobrado')}
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={form.precioCobrado}
                onChange={(e) => asignar({ precioCobrado: e.target.value })}
              />
            </Campo>
          </div>

          <Campo id="comentario" etiqueta="Comentario (opcional)">
            <textarea id="comentario" rows={3} maxLength={500} value={form.comentario} onChange={(e) => asignar({ comentario: e.target.value })} />
          </Campo>

          {errorMensaje && (
            <p className="campo__error" role="alert">
              No se envió el reporte: {errorMensaje}
            </p>
          )}
          <button type="submit" className="boton boton--primario boton--ancho" disabled={enviando}>
            {enviando ? 'Enviando…' : 'Enviar reporte'}
          </button>
        </form>
      )}
    </section>
  );
}
