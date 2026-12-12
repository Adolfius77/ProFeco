import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Aviso } from '@/common/components/Estados';
import { useAuth } from '../context/AuthContext';
import { useLogin } from '../hooks/useLogin';
import { NOMBRE_ROL } from '../utils/sesion';

export function LoginPage() {
  const { sesion, avisoSesion, limpiarAvisoSesion } = useAuth();
  const { cargando, errorServidor, ejecutarLogin, limpiarError, destinoPara } = useLogin();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errorLocal, setErrorLocal] = useState<string | null>(null);

  if (sesion && !cargando) {
    return (
      <section className="pagina pagina--angosta">
        <h1 tabIndex={-1}>Sesión iniciada</h1>
        <p>
          Entraste como <strong>{sesion.nombre}</strong> con rol <strong>{NOMBRE_ROL[sesion.rol]}</strong>.
        </p>
        <Navigate to={destinoPara(sesion.rol)} replace />
      </section>
    );
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    limpiarError();
    if (!correo.trim() || !contrasena) {
      setErrorLocal('Escribe tu correo y tu contraseña.');
      return;
    }
    setErrorLocal(null);
    const entro = await ejecutarLogin({ correo, contrasena });
    if (entro) setContrasena('');
  };

  const error = errorLocal ?? errorServidor;

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Iniciar sesión</h1>
      {avisoSesion && (
        <Aviso tipo="advertencia" alCerrar={limpiarAvisoSesion}>
          {avisoSesion}
        </Aviso>
      )}
      <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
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
        <button type="submit" className="boton boton--primario boton--ancho" disabled={cargando}>
          {cargando ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
      <p className="texto-tenue">
        ¿No tienes cuenta? <Link to="/registro">Crea una gratis</Link>
      </p>
      <p className="texto-tenue">
        Las cuentas de establecimiento pueden publicar ofertas; las de consumidor, reportar precios; las de ProFeCo, validar
        reportes y consultar sanciones.
      </p>
    </section>
  );
}
