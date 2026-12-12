import { Cargando, MensajeError, Vacio } from '@/common/components/Estados';
import { formatoFechaHora, formatoMoneda } from '@/common/utils/formatters';
import { usePreciosDeProducto } from '../hooks/usePreciosDeProducto';
import type { AccionesConsumidor } from '../types/acciones';

export function PreciosDeProducto({ productoId, acciones }: { productoId: number; acciones?: AccionesConsumidor }) {
  const { precios, cargando, error, recargar } = usePreciosDeProducto(productoId);

  if (cargando) return <Cargando texto="Cargando precios…" />;
  if (error) return <MensajeError error={error} alReintentar={recargar} titulo="No se pudieron cargar los precios" />;
  if (!precios?.length) return <Vacio titulo="Ningún establecimiento ha publicado precio para este producto." />;

  const menor = Number(precios[0].precio);
  return (
    <ul className="precios">
      {precios.map((p) => {
        const esMenor = Number(p.precio) === menor;
        return (
          <li key={p.establecimientoId} className={`precios__fila ${esMenor ? 'precios__fila--menor' : ''}`}>
            <div>
              <span className="precios__tienda">
                {acciones && (
                  <button
                    type="button"
                    className={`boton-favorito ${acciones.esFavorito(p.establecimientoId) ? 'boton-favorito--activo' : ''}`}
                    aria-pressed={acciones.esFavorito(p.establecimientoId)}
                    aria-label={`${acciones.esFavorito(p.establecimientoId) ? 'Quitar' : 'Marcar'} ${p.establecimiento} como favorita`}
                    disabled={acciones.ocupado}
                    onClick={() => acciones.alternarFavorito(p.establecimientoId, p.establecimiento)}
                  >
                    ★
                  </button>
                )}
                {p.establecimiento}
              </span>
              {p.actualizadoEn && <span className="texto-tenue">Actualizado {formatoFechaHora(p.actualizadoEn)}</span>}
            </div>
            <div className="precios__monto">
              {formatoMoneda(p.precio)}
              {esMenor && precios.length > 1 && <span className="etiqueta etiqueta--exito">Más barato</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
