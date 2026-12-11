import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buscarProductos, crearOferta } from '../api/endpoints.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { Aviso, Cargando, MensajeError } from '../componentes/Estados.jsx';
import { formatoFecha, formatoMoneda, hoyIso } from '../util/formato.js';
import { validarOferta } from '../util/reglas.js';
import { useCarga } from '../util/useCarga.js';


export function NuevaOferta() {
  const { sesion } = useAuth();
  const catalogo = useCarga(({ signal }) => buscarProductos('', { signal }), []);
  const [form, setForm] = useState({ productoId: '', precioOferta: '', vigenteHasta: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [creada, setCreada] = useState(null);
  const hoy = hoyIso();

  const cambiar = (campo) => (e) => {
    setForm((f) => ({ ...f, [campo]: e.target.value }));
    setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const enviar = async (e) => {
    e.preventDefault();
    const encontrados = validarOferta(form, hoy);
    setErrores(encontrados);
    if (Object.keys(encontrados).length) {
      document.getElementById(Object.keys(encontrados)[0])?.focus();
      return;
    }
    const producto = catalogo.datos.find((p) => String(p.id) === form.productoId);
    setEnviando(true);
    setErrorEnvio(null);
    try {
      const respuesta = await crearOferta(sesion.token, {
        productoId: producto.id,
        producto: producto.nombre,
        precioOferta: Number(form.precioOferta),
        vigenteHasta: form.vigenteHasta,
      });
      setCreada(respuesta);
      setForm({ productoId: '', precioOferta: '', vigenteHasta: '' });
    } catch (err) {
      setErrorEnvio(err);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Publicar oferta</h1>
      <p className="entrada">
        Se publicará a nombre de tu establecimiento
        {sesion.nombre ? (
          <>
            {' '}
            <strong>{sesion.nombre}</strong>
          </>
        ) : null}
        . Los consumidores conectados la verán al instante.
      </p>

      {creada && (
        <Aviso tipo="exito" alCerrar={() => setCreada(null)}>
          Oferta publicada: <strong>{creada.producto}</strong> a {formatoMoneda(creada.precioOferta)}, vigente hasta{' '}
          {formatoFecha(creada.vigenteHasta)}. <Link to="/ofertas">Ver ofertas</Link>
        </Aviso>
      )}

      {catalogo.cargando && <Cargando texto="Cargando catálogo…" />}
      <MensajeError error={catalogo.error} alReintentar={catalogo.recargar} titulo="No se pudo cargar el catálogo de productos" />

      {catalogo.datos && (
        <form className="formulario tarjeta" onSubmit={enviar} noValidate>
          <div className="campo">
            <label htmlFor="productoId">Producto</label>
            <select
              id="productoId"
              value={form.productoId}
              onChange={cambiar('productoId')}
              aria-invalid={Boolean(errores.productoId)}
              aria-describedby={errores.productoId ? 'productoId-error' : undefined}
            >
              <option value="">Elige un producto…</option>
              {catalogo.datos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre}
                  {p.presentacion ? ` (${p.presentacion})` : ''}
                  {p.marca ? ` · ${p.marca}` : ''}
                </option>
              ))}
            </select>
            {errores.productoId && (
              <p id="productoId-error" className="campo__error">
                {errores.productoId}
              </p>
            )}
            {catalogo.datos.length === 0 && <p className="campo__ayuda">El catálogo está vacío; no hay productos para ofertar.</p>}
          </div>

          <div className="campo-doble">
            <div className="campo">
              <label htmlFor="precioOferta">Precio de oferta (MXN)</label>
              <input
                id="precioOferta"
                type="number"
                inputMode="decimal"
                min="0.01"
                step="0.01"
                value={form.precioOferta}
                onChange={cambiar('precioOferta')}
                aria-invalid={Boolean(errores.precioOferta)}
                aria-describedby={errores.precioOferta ? 'precioOferta-error' : undefined}
              />
              {errores.precioOferta && (
                <p id="precioOferta-error" className="campo__error">
                  {errores.precioOferta}
                </p>
              )}
            </div>
            <div className="campo">
              <label htmlFor="vigenteHasta">Vigente hasta</label>
              <input
                id="vigenteHasta"
                type="date"
                min={hoy}
                value={form.vigenteHasta}
                onChange={cambiar('vigenteHasta')}
                aria-invalid={Boolean(errores.vigenteHasta)}
                aria-describedby={errores.vigenteHasta ? 'vigenteHasta-error' : undefined}
              />
              {errores.vigenteHasta && (
                <p id="vigenteHasta-error" className="campo__error">
                  {errores.vigenteHasta}
                </p>
              )}
            </div>
          </div>

          {errorEnvio && (
            <p className="campo__error" role="alert">
              No se publicó la oferta: {errorEnvio.message}
            </p>
          )}
          <button type="submit" className="boton boton--primario boton--ancho" disabled={enviando || catalogo.datos.length === 0}>
            {enviando ? 'Publicando…' : 'Publicar oferta'}
          </button>
        </form>
      )}
    </section>
  );
}
