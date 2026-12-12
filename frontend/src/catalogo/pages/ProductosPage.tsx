import type { FormEvent } from 'react';
import { Aviso, Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { usePreferencias } from '@/preferencias/hooks/usePreferencias';
import { useAuth } from '@/usuarios/context/AuthContext';
import { ROLES } from '@/usuarios/utils/sesion';
import { TarjetaProducto } from '../components/TarjetaProducto';
import { useBusquedaProductos } from '../hooks/useBusquedaProductos';
import type { AccionesConsumidor } from '../types/acciones';

export function ProductosPage() {
  const { texto, setTexto, consulta, buscarAhora, productos, cargando, error, recargar } = useBusquedaProductos();
  const { sesion } = useAuth();
  const esConsumidor = sesion?.rol === ROLES.CONSUMIDOR;
  const prefs = usePreferencias(esConsumidor);
  const acciones: AccionesConsumidor | undefined = esConsumidor
    ? {
        ocupado: prefs.ocupado,
        esFavorito: prefs.esFavorito,
        alternarFavorito: (id, nombre) => void prefs.alternarFavorito(id, nombre),
        estaEnLista: prefs.estaEnLista,
        agregarALista: (id, nombre) => void prefs.agregarALista(id, nombre),
        registrarBusqueda: prefs.registrarBusqueda,
      }
    : undefined;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    buscarAhora();
  };

  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Productos y precios</h1>
      <p className="entrada">Busca un producto para comparar su precio entre establecimientos.</p>
      {prefs.errorAccion && (
        <Aviso tipo="error" alCerrar={prefs.limpiarErrorAccion}>
          {prefs.errorAccion}
        </Aviso>
      )}

      <form className="buscador" role="search" onSubmit={handleSubmit}>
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
        {cargando && !productos && <Cargando texto="Buscando productos…" />}
        <MensajeError error={error} alReintentar={recargar} />
        {!error && productos && productos.length === 0 && (
          <Vacio titulo={consulta ? `No hay productos que coincidan con “${consulta}”.` : 'Todavía no hay productos en el catálogo.'}>
            {consulta && <p>Prueba con otra palabra o revisa la ortografía.</p>}
          </Vacio>
        )}
        {!error && productos && productos.length > 0 && (
          <>
            <p className="texto-tenue resultado-conteo">
              {productos.length} {productos.length === 1 ? 'producto' : 'productos'}
              {consulta && ` para “${consulta}”`}
              {cargando && ' · actualizando…'}
            </p>
            <ul className="lista-tarjetas">
              {productos.map((p) => (
                <TarjetaProducto key={p.id} producto={p} acciones={acciones} />
              ))}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
