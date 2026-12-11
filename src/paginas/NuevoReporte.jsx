import { useState } from 'react';
import { buscarProductos, crearReporte, preciosDeProducto } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Aviso, Cargando, MensajeError } from '../componentes/Estados.jsx';
import { formatoMoneda } from '../util/formato.js';
import { validarFormularioReporte } from '../util/reglas.js';
import { useCarga } from '../util/useCarga.js';

const VACIO = { productoId: '', establecimientoId: '', precioPublicado: '', precioCobrado: '', comentario: '' };


function Campo({ id, etiqueta, error, children, ayuda }) {
  return (
    <div className="campo">
      <label htmlFor={id}>{etiqueta}</label>
      {children}
      {ayuda && <p className="campo__ayuda">{ayuda}</p>}
      {error && (
        <p id={`${id}-error`} className="campo__error">
          {error}
        </p>
      )}
    </div>
  );
}

export function NuevoReporte() {
  const { sesion } = useAuth();
  const catalogo = useCarga(({ signal }) => buscarProductos('', { signal }), []);
  const [form, setForm] = useState(VACIO);
  const precios = useCarga(
    ({ signal }) => (form.productoId ? preciosDeProducto(form.productoId, { signal }) : Promise.resolve(null)),
    [form.productoId],
  );
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [creado, setCreado] = useState(null);

  const asignar = (cambios) => {
    setForm((f) => ({ ...f, ...cambios }));
    setErrores((er) => {
      const copia = { ...er };
      Object.keys(cambios).forEach((k) => delete copia[k]);
      return copia;
    });
  };

  const alElegirEstablecimiento = (e) => {
    const id = e.target.value;
    const precio = precios.datos?.find((p) => String(p.establecimientoId) === id);
    // El precio publicado se precarga desde el catálogo, pero se puede corregir
    asignar({ establecimientoId: id, precioPublicado: precio ? String(precio.precio) : '' });
  };

  const atributos = (id) => ({
    id,
    'aria-invalid': Boolean(errores[id]),
    'aria-describedby': errores[id] ? `${id}-error` : undefined,
  });

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarFormularioReporte(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) {
      document.getElementById(Object.keys(encontrados)[0])?.focus();
      return;
    }
    const producto = catalogo.datos.find((p) => String(p.id) === form.productoId);
    const precio = precios.datos.find((p) => String(p.establecimientoId) === form.establecimientoId);
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const respuesta = await crearReporte(sesion.token, {
        establecimientoId: precio.establecimientoId,
        establecimiento: precio.establecimiento,
        productoId: producto.id,
        producto: producto.nombre,
        precioPublicado: Number(form.precioPublicado),
        precioCobrado: Number(form.precioCobrado),
        comentario: form.comentario.trim(),
      });
      setCreado(respuesta);
      setForm(VACIO);
    } catch (err) {
      setErrorEnvio(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Reportar un precio</h1>
      <p className="entrada">¿Te cobraron distinto al precio publicado? Repórtalo para que ProFeCo lo revise.</p>

      {creado && (
        <Aviso tipo="exito" alCerrar={() => setCreado(null)}>
          Reporte #{creado.id} enviado: {creado.producto} en {creado.establecimiento}. Estado: <strong>pendiente de revisión</strong>.
        </Aviso>
      )}

      {catalogo.cargando && <Cargando texto="Cargando catálogo…" />}
      <MensajeError error={catalogo.error} alReintentar={catalogo.recargar} titulo="No se pudo cargar el catálogo" />

      {catalogo.datos && (
        <form className="formulario tarjeta" onSubmit={enviar} noValidate>
          <Campo id="productoId" etiqueta="Producto" error={errores.productoId}>
            <select
              {...atributos('productoId')}
              value={form.productoId}
              onChange={(e) => asignar({ productoId: e.target.value, establecimientoId: '', precioPublicado: '' })}
            >
              <option value="">Elige un producto…</option>
              {catalogo.datos.map((p) => (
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
            ayuda={form.productoId && precios.datos?.length === 0 ? 'Ningún establecimiento publica precio de este producto.' : null}
          >
            <select
              {...atributos('establecimientoId')}
              value={form.establecimientoId}
              onChange={alElegirEstablecimiento}
              disabled={!form.productoId || precios.cargando || !precios.datos?.length}
            >
              <option value="">{form.productoId && precios.cargando ? 'Cargando…' : 'Elige un establecimiento…'}</option>
              {(precios.datos || []).map((p) => (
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

          {errorEnvio && (
            <p className="campo__error" role="alert">
              No se envió el reporte: {errorEnvio.message}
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
