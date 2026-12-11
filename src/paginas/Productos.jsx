import { useEffect, useId, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { buscarProductos, preciosDeProducto } from '../api/endpoints.js';
import { Cargando, MensajeError, Vacio } from '../componentes/Estados.jsx';
import { formatoFechaHora, formatoMoneda } from '../util/formato.js';
import { useCarga } from '../util/useCarga.js';

function PreciosDeProducto({ productoId }) {
  const { datos, error, cargando, recargar } = useCarga(({ signal }) => preciosDeProducto(productoId, { signal }), [productoId]);

  if (cargando) return <Cargando texto="Cargando precios…" />;
  if (error) return <MensajeError error={error} alReintentar={recargar} titulo="No se pudieron cargar los precios" />;
  if (!datos?.length) return <Vacio titulo="Ningún establecimiento ha publicado precio para este producto." />;

  const menor = Number(datos[0].precio);
  return (
    <ul className="precios">
      {datos.map((p) => {
        const esMenor = Number(p.precio) === menor;
        return (
          <li key={p.establecimientoId} className={`precios__fila ${esMenor ? 'precios__fila--menor' : ''}`}>
            <div>
              <span className="precios__tienda">{p.establecimiento}</span>
              {p.actualizadoEn && <span className="texto-tenue">Actualizado {formatoFechaHora(p.actualizadoEn)}</span>}
            </div>
            <div className="precios__monto">
              {formatoMoneda(p.precio)}
              {esMenor && datos.length > 1 && <span className="etiqueta etiqueta--exito">Más barato</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function TarjetaProducto({ producto }) {
  const [abierto, setAbierto] = useState(false);
  const idPanel = useId();
  return (
    <li className="tarjeta">
      <div className="tarjeta__cabeza">
        <div>
          <h2 className="tarjeta__titulo">{producto.nombre}</h2>
          <p className="texto-tenue">{[producto.marca, producto.presentacion].filter(Boolean).join(' · ')}</p>
        </div>
        <button
          type="button"
          className="boton boton--secundario boton--chico"
          aria-expanded={abierto}
          aria-controls={idPanel}
          onClick={() => setAbierto((v) => !v)}
        >
          {abierto ? 'Ocultar precios' : 'Ver precios'}
        </button>
      </div>
      <div id={idPanel} hidden={!abierto}>
        {abierto && <PreciosDeProducto productoId={producto.id} />}
      </div>
    </li>
  );
}

export function Productos() {
  const [parametros, setParametros] = useSearchParams();
  const consulta = parametros.get('q') || '';
  const [texto, setTexto] = useState(consulta);

  // Búsqueda mientras se escribe (con pausa) y sincronizada con la URL (?q=)
  useEffect(() => {
    const id = setTimeout(() => {
      if (texto.trim() !== consulta) setParametros(texto.trim() ? { q: texto.trim() } : {}, { replace: true });
    }, 350);
    return () => clearTimeout(id);
  }, [texto, consulta, setParametros]);

  const { datos, error, cargando, recargar } = useCarga(({ signal }) => buscarProductos(consulta, { signal }), [consulta]);

  const enviar = (e) => {
    e.preventDefault();
    setParametros(texto.trim() ? { q: texto.trim() } : {}, { replace: true });
  };

  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Productos y precios</h1>
      <p className="entrada">Busca un producto para comparar su precio entre establecimientos.</p>

      <form className="buscador" role="search" onSubmit={enviar}>
        <label htmlFor="busqueda" className="sr-only">
          Buscar por nombre o marca
        </label>
        <input
          id="busqueda"
          type="search"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Buscar por nombre o marca, p. ej. arroz"
          autoComplete="off"
          enterKeyHint="search"
        />
        <button type="submit" className="boton boton--primario">
          Buscar
        </button>
      </form>

      <div aria-live="polite" aria-busy={cargando}>
        {cargando && !datos && <Cargando texto="Buscando productos…" />}
        <MensajeError error={error} alReintentar={recargar} />
        {!error && datos && datos.length === 0 && (
          <Vacio titulo={consulta ? `No hay productos que coincidan con “${consulta}”.` : 'Todavía no hay productos en el catálogo.'}>
            {consulta && <p>Prueba con otra palabra o revisa la ortografía.</p>}
          </Vacio>
        )}
        {!error && datos && datos.length > 0 && (
          <>
            <p className="texto-tenue resultado-conteo">
              {datos.length} {datos.length === 1 ? 'producto' : 'productos'}
              {consulta && ` para “${consulta}”`}
              {cargando && ' · actualizando…'}
            </p>
            <ul className="lista-tarjetas">
              {datos.map((p) => (
                <TarjetaProducto key={p.id} producto={p} />
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
