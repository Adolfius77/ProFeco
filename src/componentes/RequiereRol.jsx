import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { NOMBRE_ROL } from '../auth/sesion.js';

/** Protege una pantalla por rol. La autorización real la aplica el gateway; esto solo guía la interfaz. */
export function RequiereRol({ roles, children }) {
  const { sesion } = useAuth();
  const ubicacion = useLocation();

  if (!sesion) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  }
  if (!roles.includes(sesion.rol)) {
    return (
      <section className="pagina">
        <h1 tabIndex={-1}>Sin permiso</h1>
        <p>
          Esta sección es para cuentas de tipo {roles.map((r) => NOMBRE_ROL[r]).join(' o ')}. Tu cuenta es de tipo{' '}
          {NOMBRE_ROL[sesion.rol]}.
        </p>
        <Link to="/" className="boton boton--secundario">
          Ir a productos
        </Link>
      </section>
    );
  }
  return children;
}
