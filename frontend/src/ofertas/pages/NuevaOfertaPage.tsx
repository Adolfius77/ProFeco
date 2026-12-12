import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Aviso, Cargando, MensajeError } from '@/common/components/Estados';
import { formatoFecha, formatoMoneda } from '@/common/utils/formatters';
import { useSesion } from '@/usuarios/context/AuthContext';
import { useNuevaOferta } from '../hooks/useNuevaOferta';

export function NuevaOfertaPage() {
  const sesion = useSesion();
  const { catalogo, form, errores, cambiar, publicar, enviando, errorMensaje, creada, cerrarAviso, hoy } = useNuevaOferta();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const campoConError = await publicar();
    if (campoConError) document.getElementById(campoConError)?.focus();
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
        <Aviso tipo="exito" alCerrar={cerrarAviso}>
          Oferta publicada: <strong>{creada.producto}</strong> a {formatoMoneda(creada.precioOferta)}, vigente hasta{' '}
          {formatoFecha(creada.vigenteHasta)}. <Link to="/ofertas">Ver ofertas</Link>
        </Aviso>
      )}

      {catalogo.cargando && <Cargando texto="Cargando catálogo…" />}
      <MensajeError error={catalogo.error} alReintentar={catalogo.recargar} titulo="No se pudo cargar el catálogo de productos" />

      {catalogo.productos && (
        <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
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
              {catalogo.productos.map((p) => (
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
            {catalogo.productos.length === 0 && <p className="campo__ayuda">El catálogo está vacío; no hay productos para ofertar.</p>}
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

          {errorMensaje && (
            <p className="campo__error" role="alert">
              No se publicó la oferta: {errorMensaje}
            </p>
          )}
          <button type="submit" className="boton boton--primario boton--ancho" disabled={enviando || catalogo.productos.length === 0}>
            {enviando ? 'Publicando…' : 'Publicar oferta'}
          </button>
        </form>
      )}
    </section>
  );
}
