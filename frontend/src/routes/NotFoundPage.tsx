import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <section className="pagina">
      <h1 tabIndex={-1}>Página no encontrada</h1>
      <p>La dirección que abriste no existe.</p>
      <Link to="/" className="boton boton--secundario">
        Ir a productos
      </Link>
    </section>
  );
}
