import { lazy, Suspense } from 'react';
import { Navigate, Route } from 'react-router-dom';

import ProtectedRoute from './ProtectedRoute';
import PermissionRoute from './PermissionRoute';
import AccountTypeRoute from './AccountTypeRoute';
import { PERMS } from './permissions';
import PageLoader from '../components/PageLoader';

import AdminLayout from '../layouts/AdminLayout';
import SocioLayout from '../layouts/SocioLayout';
import CambioNombreAlcantarilladoPage from '../modules/cambioNombreAlcantarillado/pages/CambioNombrePage';

import EgresosTab from '../modules/egresos/pages/EgresosTab';
//reportes
import AccionReporteTab from '../modules/reportes/accion/AccionTab';
import ReporteTabPage from '../modules/reportes/cobros/CobrosTab';
import ReporteReciboTab from '../modules/reportes/recibo/ReciboTab';
import ReporteEgreso from '../modules/reportes/egreso/page/Egreso';
//
import LecturasAccionPage from '../modules/lecturas/lecturasAccion/page/LecturasAccionPage';

// Admin pages (lazy)

const AdminPage = lazy(() => import('../modules/Admin/pages/AdminPage'));

const RolesPage = lazy(() => import('../modules/roles/pages/RolesPage'));
const GestionesPage = lazy(
  () => import('../modules/gestiones/pages/GestionesPage'),
);
const PeriodosPage = lazy(
  () => import('../modules/periodo/pages/PeriodosPage'),
);
//const SocioPage = lazy(() => import('../modules/socios/pages/SocioPage'));
import SocioPage from '../modules/socios/pages/SocioPage';
//accion agua
// const AccionesPage = lazy(
//   () => import('../modules/acciones/pages/AccionesPage'),
// );
//Acciones Agua
import AccionAguaPage from '../modules/accionAgua/accion/page/AccionPage';
import DetalleAccionAguaPage from '../modules/accionAgua/detalleAccion/page/DetalleAccionPage';
import TipoAccionAguaPage from '../modules/accionAgua/tiposAccion/page/TipoAccionPage';
import CambioNombreAguaPage from '../modules/accionCambioNombre/page/CambioNombrePage';
//Acciones Alcantarillado
import AccionAlcantarilladoPage from '../modules/accionAlcantarillado/accion/page/AccionPage';
import DetalleAccionAlcantarrilladoPage from '../modules/accionAlcantarillado/detalleAccion/page/DetalleAccionPage';
const AlcantarilladoPage = lazy(
  () => import('../modules/alcantarillado/pages/AlcantarilladoPage'),
);
const AccionesAlcantarilladoPage = lazy(
  () => import('../modules/alcantarillado/pages/AccionesAlcantarilladoPage'),
);

const CambioNombrePage = lazy(
  () => import('../modules/cambioNombre/pages/CambioNombrePage'),
);
//************ */
import CobrosTab from '../modules/cobros/pages/CobrosTabs';

const LecturasPage = lazy(
  () => import('../modules/lecturas/pages/LecturasPage'),
);

const TarifasPage = lazy(() => import('../modules/tarifas/pages/TarifasPage'));
const CallesPage = lazy(() => import('../modules/calles/pages/CallesPage'));
const AsambleasPage = lazy(
  () => import('../modules/asambleas/pages/AsambleasPage'),
);
// const TipoAccionPage = lazy(
//   () => import('../modules/tipoAccion/pages/TipoAccionPage'),
// );
const InventarioPage = lazy(
  () => import('../modules/inventario/pages/InventarioPage'),
);
const MultasPage = lazy(() => import('../modules/multas/pages/MultasPage'));
const AdelantoPagosPage = lazy(
  () => import('../modules/adelantoPagos/pages/AdelantoPagosPage'),
);

const ReciboUniversaPage = lazy(
  () => import('../modules/reciboUniversal/page/ReciboUniversaPage'),
);
const CobroUniversalDosPage = lazy(
  () => import('../modules/reciboUniversal/page/cobroUniversalPage'),
);

// Socio portal pages (lazy)
const SocioDashboardPage = lazy(
  () => import('../modules/socioPortal/pages/SocioDashboardPage'),
);
const MisAccionesPage = lazy(
  () => import('../modules/socioPortal/pages/MisAccionesPage'),
);
const MisLecturasPage = lazy(
  () => import('../modules/socioPortal/pages/MisLecturasPage'),
);
const MisCobrosPage = lazy(
  () => import('../modules/socioPortal/pages/MisCobrosPage'),
);
const MisRecibosPage = lazy(
  () => import('../modules/socioPortal/pages/MisRecibosPage'),
);
const MiPerfilPage = lazy(
  () => import('../modules/socioPortal/pages/MiPerfilPage'),
);
const CambiarContrasenaPage = lazy(
  () => import('../modules/socioPortal/pages/CambiarContrasenaPage'),
);

const load = (Component) => (
  <Suspense fallback={<PageLoader />}>
    <Component />
  </Suspense>
);

const guard = (codes) => <PermissionRoute permission={codes} />;

export const privateRoutes = (
  <Route element={<ProtectedRoute />}>
    <Route element={<AccountTypeRoute allowed={['ADMIN']} />}>
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="socios" replace />} />

        <Route element={guard(PERMS.USUARIOS)}>
          <Route path="usuarios" element={load(AdminPage)} />
        </Route>

        <Route element={guard(PERMS.ROLES)}>
          <Route path="roles" element={load(RolesPage)} />
        </Route>

        <Route element={guard(PERMS.GESTIONES)}>
          <Route path="gestiones" element={load(GestionesPage)} />
        </Route>

        <Route element={guard(PERMS.PERIODOS)}>
          <Route path="periodos" element={load(PeriodosPage)} />
        </Route>

        <Route element={guard(PERMS.ACCIONES)}>
          <Route path="acciones-agua" element={<AccionAguaPage />} />
          <Route
            path="detalle-accion-agua"
            element={<DetalleAccionAguaPage />}
          />
          <Route path="tipo-accion-agua" element={<TipoAccionAguaPage />} />
          <Route
            path="cambio-nombre-agua"
            element={<CambioNombreAguaPage tipo_servicio={'AGUA'} />}
          />
        </Route>

        {/* accion alcantarillado */}
        <Route element={guard(PERMS.ACCIONES)}>
          <Route
            path="accion-alcantarillado"
            element={<AccionAlcantarilladoPage />}
          />
          <Route
            path="detalle-accion-alcantarrilado"
            element={<DetalleAccionAlcantarrilladoPage />}
          />
          <Route
            path="cambio-nombre-alcantarillado"
            element={<CambioNombreAguaPage tipo_servicio={'ALCANTARILLADO'} />}
          />
        </Route>

        <Route element={guard(PERMS.SOCIOS)}>
          <Route path="socios" element={load(SocioPage)} />
        </Route>

        <Route element={guard(PERMS.CALLES)}>
          <Route path="calles" element={load(CallesPage)} />
        </Route>

        <Route element={guard(PERMS.TARIFAS)}>
          <Route path="tarifas" element={load(TarifasPage)} />
        </Route>

        <Route element={guard(PERMS.MULTAS)}>
          <Route path="multas" element={load(MultasPage)} />
        </Route>

        <Route element={guard(PERMS.COBROS)}>
          <Route path="cobros" element={<CobrosTab />} />
          <Route path="recibo-universal" element={load(ReciboUniversaPage)} />
          <Route
            path="cobro-universal-dos"
            element={load(CobroUniversalDosPage)}
          />
        </Route>

        <Route element={guard(PERMS.LECTURAS)}>
          <Route path="lecturas" element={load(LecturasPage)} />
          <Route path="lectura/historial" element={<LecturasAccionPage />} />
        </Route>

        <Route element={guard(PERMS.ASAMBLEAS)}>
          <Route path="asambleas" element={load(AsambleasPage)} />
        </Route>

        <Route element={guard(PERMS.EGRESOS)}>
          <Route path="egresos" element={<EgresosTab />} />
        </Route>

        <Route element={guard(PERMS.REPORTES)}>
          <Route path="reportes-accion" element={<AccionReporteTab />} />
          <Route path="reportes-cobro" element={<ReporteTabPage />} />
          <Route path="reportes-recibo" element={<ReporteReciboTab />} />
          <Route path="reportes-egreso" element={<ReporteEgreso />} />
        </Route>

        <Route element={guard(PERMS.INVENTARIO)}>
          <Route path="inventario" element={load(InventarioPage)} />
        </Route>

        <Route path="*" element={<Navigate to="dashboard" replace />} />
      </Route>
    </Route>

    <Route element={<AccountTypeRoute allowed={['SOCIO']} />}>
      <Route path="/socio" element={<SocioLayout />}>
        <Route index element={<Navigate to="inicio" replace />} />
        <Route path="inicio" element={load(SocioDashboardPage)} />
        <Route path="acciones" element={load(MisAccionesPage)} />
        <Route path="lecturas" element={load(MisLecturasPage)} />
        <Route path="cobros" element={load(MisCobrosPage)} />
        <Route path="recibos" element={load(MisRecibosPage)} />
        <Route path="perfil" element={load(MiPerfilPage)} />
        <Route
          path="cambiar-contrasena"
          element={load(CambiarContrasenaPage)}
        />
        <Route path="*" element={<Navigate to="inicio" replace />} />
      </Route>
    </Route>

    <Route
      path="/cliente/*"
      element={<Navigate to="/socio/inicio" replace />}
    />
  </Route>
);
