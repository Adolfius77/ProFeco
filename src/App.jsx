import { Link, Route, Routes } from 'react-router-dom';
import { ROLES } from './auth/sesion.js';
import { Layout } from './componentes/Layout.jsx';
import { RequiereRol } from './componentes/RequiereRol.jsx';
import { Login } from './paginas/Login.jsx';
import { NuevaOferta } from './paginas/NuevaOferta.jsx';
import { NuevoReporte } from './paginas/NuevoReporte.jsx';
import { Ofertas } from './paginas/Ofertas.jsx';
import { Productos } from './paginas/Productos.jsx';
import { Reportes } from './paginas/Reportes.jsx';
import { Sanciones } from './paginas/Sanciones.jsx';

function NoEncontrada() {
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

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Productos />} />
        <Route path="ofertas" element={<Ofertas />} />
        <Route
          path="ofertas/nueva"
          element={
            <RequiereRol roles={[ROLES.ESTABLECIMIENTO]}>
              <NuevaOferta />
            </RequiereRol>
          }
        />
        <Route
          path="reportes/nuevo"
          element={
            <RequiereRol roles={[ROLES.CONSUMIDOR]}>
              <NuevoReporte />
            </RequiereRol>
          }
        />
        <Route
          path="reportes"
          element={
            <RequiereRol roles={[ROLES.PROFECO]}>
              <Reportes />
            </RequiereRol>
          }
        />
        <Route
          path="sanciones"
          element={
            <RequiereRol roles={[ROLES.PROFECO]}>
              <Sanciones />
            </RequiereRol>
          }
        />
        <Route path="login" element={<Login />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}
