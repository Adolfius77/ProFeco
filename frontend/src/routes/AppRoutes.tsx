import { Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { MisPreciosPage } from '@/catalogo/pages/MisPreciosPage';
import { ProductosPage } from '@/catalogo/pages/ProductosPage';
import { NuevaOfertaPage } from '@/ofertas/pages/NuevaOfertaPage';
import { OfertasPage } from '@/ofertas/pages/OfertasPage';
import { MiRetroalimentacionPage } from '@/opiniones/pages/MiRetroalimentacionPage';
import { OpinarPage } from '@/opiniones/pages/OpinarPage';
import { PreferenciasPage } from '@/preferencias/pages/PreferenciasPage';
import { NuevoReportePage } from '@/reportes/pages/NuevoReportePage';
import { ReportesPage } from '@/reportes/pages/ReportesPage';
import { SancionesPage } from '@/sanciones/pages/SancionesPage';
import { RequiereRol } from '@/usuarios/components/RequiereRol';
import { LoginPage } from '@/usuarios/pages/LoginPage';
import { RegistroPage } from '@/usuarios/pages/RegistroPage';
import { ROLES } from '@/usuarios/utils/sesion';
import { NotFoundPage } from './NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<ProductosPage />} />
        <Route
          path="ofertas"
          element={
            <RequiereRol roles={[ROLES.CONSUMIDOR, ROLES.ESTABLECIMIENTO, ROLES.PROFECO]}>
              <OfertasPage />
            </RequiereRol>
          }
        />
        <Route
          path="ofertas/nueva"
          element={
            <RequiereRol roles={[ROLES.ESTABLECIMIENTO]}>
              <NuevaOfertaPage />
            </RequiereRol>
          }
        />
        <Route
          path="reportes/nuevo"
          element={
            <RequiereRol roles={[ROLES.CONSUMIDOR]}>
              <NuevoReportePage />
            </RequiereRol>
          }
        />
        <Route
          path="reportes"
          element={
            <RequiereRol roles={[ROLES.PROFECO]}>
              <ReportesPage />
            </RequiereRol>
          }
        />
        <Route
          path="sanciones"
          element={
            <RequiereRol roles={[ROLES.PROFECO]}>
              <SancionesPage />
            </RequiereRol>
          }
        />
        <Route
          path="preferencias"
          element={
            <RequiereRol roles={[ROLES.CONSUMIDOR]}>
              <PreferenciasPage />
            </RequiereRol>
          }
        />
        <Route
          path="opinar"
          element={
            <RequiereRol roles={[ROLES.CONSUMIDOR]}>
              <OpinarPage />
            </RequiereRol>
          }
        />
        <Route
          path="mis-precios"
          element={
            <RequiereRol roles={[ROLES.ESTABLECIMIENTO]}>
              <MisPreciosPage />
            </RequiereRol>
          }
        />
        <Route
          path="mi-retroalimentacion"
          element={
            <RequiereRol roles={[ROLES.ESTABLECIMIENTO]}>
              <MiRetroalimentacionPage />
            </RequiereRol>
          }
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegistroPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
