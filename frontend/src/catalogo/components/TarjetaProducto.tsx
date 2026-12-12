import { useId, useState } from 'react';
import type { AccionesConsumidor } from '../types/acciones';
import type { Producto } from '../types/catalogo';
import { PreciosDeProducto } from './PreciosDeProducto';


export function TarjetaProducto({ producto, acciones }: { producto: Producto; acciones?: AccionesConsumidor }) {
  const [abierto, setAbierto] = useState(false);
  const idPanel = useId();
  const enLista = acciones?.estaEnLista(producto.id) ?? false;

  const alternar = () => {
    if (!abierto) acciones?.registrarBusqueda(producto.id, producto.nombre);
    setAbierto((v) => !v);
  };
  return (
    <li className="tarjeta">
      <div className="tarjeta__cabeza">
        <div>
          <h2 className="tarjeta__titulo">{producto.nombre}</h2>
          <p className="texto-tenue">{[producto.marca, producto.presentacion].filter(Boolean).join(' · ')}</p>
        </div>
        <div className="acciones">
          {acciones && (
            <button
              type="button"
              className="boton boton--fantasma boton--chico"
              disabled={acciones.ocupado || enLista}
              onClick={() => acciones.agregarALista(producto.id, producto.nombre)}
            >
              {enLista ? 'En tu lista' : 'Agregar a mi lista'}
            </button>
          )}
          <button
            type="button"
            className="boton boton--secundario boton--chico"
            aria-expanded={abierto}
            aria-controls={idPanel}
            onClick={alternar}
          >
            {abierto ? 'Ocultar precios' : 'Ver precios'}
          </button>
        </div>
      </div>
      <div id={idPanel} hidden={!abierto}>
        {abierto && <PreciosDeProducto productoId={producto.id} acciones={acciones} />}
      </div>
    </li>
  );
}
