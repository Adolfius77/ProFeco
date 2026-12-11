import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { NOMBRE_ROL, ROLES } from '../auth/sesion.js';
import { EstadoConexion } from './EstadoConexion.jsx';

function enlacesPara(sesion) {
  const enlaces = [
    { a: '/', texto: 'Productos', fin: true },
    { a: '/ofertas', texto: 'Ofertas', fin: true },
  ];
  if (sesion?.rol === ROLES.ESTABLECIMIENTO) enlaces.push({ a: '/ofertas/nueva', texto: 'Publicar oferta' });
  if (sesion?.rol === ROLES.CONSUMIDOR) enlaces.push({ a: '/reportes/nuevo', texto: 'Reportar precio' });
  if (sesion?.rol === ROLES.PROFECO) {
    enlaces.push({ a: '/reportes', texto: 'Reportes', fin: true });
    enlaces.push({ a: '/sanciones', texto: 'Sanciones' });
  }
  return enlaces;
}

export function Layout() {
  const { sesion, cerrarSesion } = useAuth();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const ubicacion = useLocation();
  const navegar = useNavigate();
  const principal = useRef(null);
  const primeraVez = useRef(true);

  // Al cambiar de pantalla: cerrar menú y llevar el foco al título (útil con teclado y lector de pantalla)
  useEffect(() => {
    setMenuAbierto(false);
    if (primeraVez.current) {
      primeraVez.current = false;
      return;
    }
    const titulo = principal.current?.querySelector('h1');
    (titulo || principal.current)?.focus({ preventScroll: false });
  }, [ubicacion.pathname]);

  useEffect(() => {
    if (!menuAbierto) return undefined;
    const alPresionar = (e) => e.key === 'Escape' && setMenuAbierto(false);
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [menuAbierto]);

  const salir = () => {
    cerrarSesion();
    navegar('/');
  };

  return (
    <>
      <a href="#contenido" className="saltar">
        Saltar al contenido
      </a>
      <header className="cabecera">
        <div className="cabecera__fila contenedor">
          <Link to="/" className="marca" aria-label="ProFeco, inicio">
            <svg viewBox="0 0 64 64" aria-hidden="true" className="marca__icono">
              <rect width="64" height="64" rx="14" fill="currentColor" />
              <path d="M18 40l10-10 8 8 12-14" fill="none" stroke="#f4b740" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>ProFeco</span>
          </Link>
          <EstadoConexion />
          <button
            type="button"
            className="menu-boton"
            aria-expanded={menuAbierto}
            aria-controls="navegacion"
            onClick={() => setMenuAbierto((v) => !v)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {menuAbierto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
            <span className="sr-only">{menuAbierto ? 'Cerrar menú' : 'Abrir menú'}</span>
          </button>
        </div>
        <nav id="navegacion" className={`navegacion ${menuAbierto ? 'navegacion--abierta' : ''}`} aria-label="Principal">
          <div className="contenedor navegacion__fila">
            <ul className="navegacion__lista">
              {enlacesPara(sesion).map((e) => (
                <li key={e.a}>
                  <NavLink to={e.a} end={e.fin} className="navegacion__enlace">
                    {e.texto}
                  </NavLink>
                </li>
              ))}
            </ul>
            <div className="sesion">
              {sesion ? (
                <>
                  <span className="sesion__quien">
                    <span className="sesion__nombre">{sesion.nombre || 'Sesión iniciada'}</span>
                    <span className={`etiqueta etiqueta--${sesion.rol.toLowerCase()}`}>{NOMBRE_ROL[sesion.rol]}</span>
                  </span>
                  <button type="button" className="boton boton--fantasma boton--chico" onClick={salir}>
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <NavLink to="/login" className="boton boton--primario boton--chico">
                  Iniciar sesión
                </NavLink>
              )}
            </div>
          </div>
        </nav>
      </header>
      <main id="contenido" ref={principal} tabIndex={-1} className="contenedor principal">
        <Outlet />
      </main>
      <footer className="pie contenedor">
        <p>Precios informativos publicados por los establecimientos registrados.</p>
      </footer>
    </>
  );
}
