import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';
import { NOMBRE_ROL, ROLES } from '../auth/sesion.js';
import { Aviso } from '../componentes/Estados.jsx';

const DESTINO_POR_ROL = {
  [ROLES.CONSUMIDOR]: '/',
  [ROLES.ESTABLECIMIENTO]: '/ofertas/nueva',
  [ROLES.PROFECO]: '/reportes',
};

export function Login() {
  const { sesion, entrar, aviso, limpiarAviso } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState(null);

  if (sesion && !enviando) {
    return (
      <section className="pagina pagina--angosta">
        <h1 tabIndex={-1}>Sesión iniciada</h1>
        <p>
          Entraste como <strong>{sesion.nombre}</strong> con rol <strong>{NOMBRE_ROL[sesion.rol]}</strong>.
        </p>
        <Navigate to={ubicacion.state?.desde || DESTINO_POR_ROL[sesion.rol]} replace />
      </section>
    );
  }

  const enviar = async (e) => {
    e.preventDefault();
    if (!correo.trim() || !contrasena) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const nueva = await entrar(correo.trim(), contrasena);
      setContrasena('');
      navegar(ubicacion.state?.desde || DESTINO_POR_ROL[nueva.rol], { replace: true });
    } catch (err) {
      // Nunca se registra la contraseña ni el token: solo se muestra el mensaje del servidor
      setError(err.message);
      setEnviando(false);
    }
  };

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Iniciar sesión</h1>
      {aviso && (
        <Aviso tipo="advertencia" alCerrar={limpiarAviso}>
          {aviso}
        </Aviso>
      )}
      <form className="formulario tarjeta" onSubmit={enviar} noValidate>
        <div className="campo">
          <label htmlFor="correo">Correo</label>
          <input
            id="correo"
            type="email"
            autoComplete="username"
            inputMode="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </div>
        <div className="campo">
          <label htmlFor="contrasena">Contraseña</label>
          <input
            id="contrasena"
            type="password"
            autoComplete="current-password"
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            required
          />
        </div>
        {error && (
          <p className="campo__error" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="boton boton--primario boton--ancho" disabled={enviando}>
          {enviando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="texto-tenue">
        Las cuentas de establecimiento pueden publicar ofertas; las de consumidor, reportar precios; las de ProFeCo, validar
        reportes y consultar sanciones.
      </p>
    </section>
  );
}
