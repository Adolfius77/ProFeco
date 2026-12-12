import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { atributosDeCampo, Campo } from '@/common/components/Campo';
import type { Errores } from '@/common/types/comunes';
import { useAuth } from '../context/AuthContext';
import { useRegistro } from '../hooks/useRegistro';
import { MINIMO_CONTRASENA, validarRegistro, type FormularioRegistro } from '../utils/reglasRegistro';

const VACIO: FormularioRegistro = { nombre: '', correo: '', contrasena: '', confirmacion: '' };

export function RegistroPage() {
  const { sesion } = useAuth();
  const { enviando, errorServidor, registrar, limpiarError } = useRegistro();
  const [form, setForm] = useState<FormularioRegistro>(VACIO);
  const [errores, setErrores] = useState<Errores<keyof FormularioRegistro>>({});

  if (sesion && !enviando) return <Navigate to="/" replace />;

  const cambiar = (campo: keyof FormularioRegistro) => (valor: string) => {
    setForm((f) => ({ ...f, [campo]: valor }));
    if (errores[campo]) setErrores((e) => ({ ...e, [campo]: undefined }));
    limpiarError();
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nuevos = validarRegistro(form);
    setErrores(nuevos);
    if (Object.keys(nuevos).length > 0) {
      document.getElementById(Object.keys(nuevos)[0])?.focus();
      return;
    }
    const creada = await registrar({ nombre: form.nombre, correo: form.correo, contrasena: form.contrasena });
    if (!creada) setForm((f) => ({ ...f, contrasena: '', confirmacion: '' }));
  };

  return (
    <section className="pagina pagina--angosta">
      <h1 tabIndex={-1}>Crear cuenta</h1>
      <p className="texto-tenue">
        Con tu cuenta puedes guardar tiendas favoritas, armar tu lista del súper, reportar precios y recibir ofertas en vivo.
      </p>
      <form className="formulario tarjeta" onSubmit={handleSubmit} noValidate>
        <Campo id="nombre" etiqueta="Nombre" error={errores.nombre}>
          <input
            {...atributosDeCampo('nombre', errores.nombre)}
            type="text"
            autoComplete="name"
            maxLength={80}
            value={form.nombre}
            onChange={(e) => cambiar('nombre')(e.target.value)}
            required
          />
        </Campo>
        <Campo id="correo" etiqueta="Correo" error={errores.correo}>
          <input
            {...atributosDeCampo('correo', errores.correo)}
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={120}
            value={form.correo}
            onChange={(e) => cambiar('correo')(e.target.value)}
            required
          />
        </Campo>
        <Campo id="contrasena" etiqueta="Contraseña" error={errores.contrasena} ayuda={`Mínimo ${MINIMO_CONTRASENA} caracteres.`}>
          <input
            {...atributosDeCampo('contrasena', errores.contrasena)}
            type="password"
            autoComplete="new-password"
            value={form.contrasena}
            onChange={(e) => cambiar('contrasena')(e.target.value)}
            required
          />
        </Campo>
        <Campo id="confirmacion" etiqueta="Repite la contraseña" error={errores.confirmacion}>
          <input
            {...atributosDeCampo('confirmacion', errores.confirmacion)}
            type="password"
            autoComplete="new-password"
            value={form.confirmacion}
            onChange={(e) => cambiar('confirmacion')(e.target.value)}
            required
          />
        </Campo>
        {errorServidor && (
          <p className="campo__error" role="alert">
            {errorServidor}
          </p>
        )}
        <button type="submit" className="boton boton--primario boton--ancho" disabled={enviando}>
          {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
        </button>
      </form>
      <p className="texto-tenue">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
      <p className="texto-tenue">Las cuentas de tienda y de ProFeCo las da de alta el administrador.</p>
    </section>
  );
}
