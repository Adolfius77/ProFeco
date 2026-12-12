import { Link } from 'react-router-dom';
import { Aviso, Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { usePreferencias } from '../hooks/usePreferencias';

export function PreferenciasPage() {
  const p = usePreferencias();
  const prefs = p.preferencias;
  const pendientes = prefs?.lista.filter((a) => !a.comprado).length ?? 0;

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Mis preferencias</h1>
      <p className="entrada">
        Tu lista de súper, tus tiendas favoritas y lo que más buscas. Agrega productos y favoritas desde <Link to="/">Productos</Link>.
      </p>

      {p.errorAccion && (
        <Aviso tipo="error" alCerrar={p.limpiarErrorAccion}>
          {p.errorAccion}
        </Aviso>
      )}
      {p.cargando && !prefs && <Cargando texto="Cargando tus preferencias…" />}
      <MensajeError error={p.error} alReintentar={p.recargar} titulo="No se pudieron cargar tus preferencias" />

      {prefs && (
        <>
          <h2>Lista de súper</h2>
          {prefs.lista.length === 0 ? (
            <Vacio titulo="Tu lista está vacía." />
          ) : (
            <>
              <p className="texto-tenue">
                {pendientes === 0 ? 'Ya tienes todo.' : `Te faltan ${pendientes} ${pendientes === 1 ? 'producto' : 'productos'}.`}
              </p>
              <ul className="lista-tarjetas">
                {prefs.lista.map((a) => (
                  <li key={a.id} className={`tarjeta lista-super__fila ${a.comprado ? 'lista-super__fila--comprado' : ''}`}>
                    <label className="lista-super__producto">
                      <input type="checkbox" checked={a.comprado} disabled={p.ocupado} onChange={(e) => p.marcarComprado(a.id, e.target.checked)} />
                      <span>{a.producto}</span>
                    </label>
                    <div className="acciones">
                      <button
                        type="button"
                        className="boton boton--secundario boton--chico"
                        disabled={p.ocupado || a.cantidad <= 1}
                        onClick={() => p.cambiarCantidad(a.id, a.cantidad - 1)}
                        aria-label={`Quitar uno de ${a.producto}`}
                      >
                        −
                      </button>
                      <span aria-live="polite">{a.cantidad}</span>
                      <button
                        type="button"
                        className="boton boton--secundario boton--chico"
                        disabled={p.ocupado || a.cantidad >= 99}
                        onClick={() => p.cambiarCantidad(a.id, a.cantidad + 1)}
                        aria-label={`Agregar uno de ${a.producto}`}
                      >
                        +
                      </button>
                      <button type="button" className="boton boton--fantasma boton--chico" disabled={p.ocupado} onClick={() => p.quitarDeLista(a.id)}>
                        Quitar
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h2>Tiendas favoritas</h2>
          {prefs.favoritos.length === 0 ? (
            <Vacio titulo="No tienes tiendas favoritas.">
              <p>Al ver los precios de un producto, toca la estrella junto a la tienda.</p>
            </Vacio>
          ) : (
            <ul className="lista-tarjetas">
              {prefs.favoritos.map((f) => (
                <li key={f.establecimientoId} className="tarjeta tarjeta__cabeza">
                  <span>
                    <span className="estrellas" aria-hidden="true">
                      ★
                    </span>{' '}
                    {f.establecimiento}
                  </span>
                  <button type="button" className="boton boton--fantasma boton--chico" disabled={p.ocupado} onClick={() => p.quitarFavorito(f.establecimientoId)}>
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          )}

          <h2>Lo que más buscas</h2>
          {prefs.masBuscados.length === 0 ? (
            <Vacio titulo="Todavía no has consultado precios." />
          ) : (
            <ol className="lista-tarjetas">
              {prefs.masBuscados.map((b) => (
                <li key={b.productoId} className="tarjeta tarjeta__cabeza">
                  <Link to={`/?q=${encodeURIComponent(b.producto)}`}>{b.producto}</Link>
                  <span className="texto-tenue">{b.veces === 1 ? '1 consulta' : `${b.veces} consultas`}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}
