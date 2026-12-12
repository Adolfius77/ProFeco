import { useState, type FormEvent } from 'react';
import { Aviso, Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora, formatoMoneda } from '@/common/utils/formatters';
import { useSesion } from '@/usuarios/context/AuthContext';
import { useMisPrecios } from '../hooks/useMisPrecios';
import type { Producto } from '../types/catalogo';

export function MisPreciosPage() {
  const sesion = useSesion();
  const { filas, cargando, error, recargar, guardando, resultado, limpiarResultado, publicar } = useMisPrecios(sesion.establecimientoId);
  const [nuevos, setNuevos] = useState<Record<number, string>>({});

  const handleSubmit = async (e: FormEvent<HTMLFormElement>, producto: Producto) => {
    e.preventDefault();
    const publicado = await publicar(producto, nuevos[producto.id] ?? '');
    if (publicado) setNuevos((n) => ({ ...n, [producto.id]: '' }));
  };

  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Mis precios</h1>
      <p className="entrada">
        Publica o actualiza el precio de cada producto en <strong>{sesion.nombre || 'tu establecimiento'}</strong>. Los consumidores lo ven al
        comparar.
      </p>

      {resultado && (
        <Aviso tipo={resultado.tipo} alCerrar={limpiarResultado}>
          {resultado.texto}
        </Aviso>
      )}
      {cargando && !filas && <Cargando texto="Cargando tus precios…" />}
      <MensajeError error={error} alReintentar={recargar} titulo="No se pudo cargar tu lista de precios" />
      {filas?.length === 0 && <Vacio titulo="El catálogo no tiene productos." />}

      {filas && filas.length > 0 && (
        <ul className="lista-tarjetas">
          {filas.map(({ producto, precio, actualizadoEn }) => (
            <li key={producto.id} className="tarjeta">
              <div className="tarjeta__cabeza">
                <div>
                  <h2 className="tarjeta__titulo">{producto.nombre}</h2>
                  <p className="texto-tenue">
                    {precio === null ? 'Sin precio publicado' : `Actual ${formatoMoneda(precio)}`}
                    {actualizadoEn && ` · ${formatoFechaHora(actualizadoEn)}`}
                  </p>
                </div>
              </div>
              <form className="buscador" onSubmit={(e) => handleSubmit(e, producto)} noValidate>
                <label htmlFor={`precio-${producto.id}`} className="sr-only">
                  Nuevo precio de {producto.nombre}
                </label>
                <input
                  id={`precio-${producto.id}`}
                  type="number"
                  inputMode="decimal"
                  min="0.01"
                  step="0.01"
                  placeholder="Nuevo precio (MXN)"
                  value={nuevos[producto.id] ?? ''}
                  onChange={(e) => setNuevos((n) => ({ ...n, [producto.id]: e.target.value }))}
                />
                <button type="submit" className="boton boton--primario" disabled={guardando !== null}>
                  {guardando === producto.id ? 'Publicando…' : 'Publicar'}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
