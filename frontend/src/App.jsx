import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './shared/components/Layout'
import ProtectedRoute from './shared/components/ProtectedRoute'
import RequireRole from './shared/components/RequireRole'
import Login from './modules/auth/Login'
import RecuperarPassword from './modules/auth/RecuperarPassword'
import RestablecerPassword from './modules/auth/RestablecerPassword'
import ConsultaFolio from './modules/correspondencia/entrada/ConsultaFolio'
import CatalogoPage from './modules/catalogo'
import UsuariosPage from './modules/usuarios'
import EntradaPage from './modules/correspondencia/entrada'
import MiBandejaPage from './modules/correspondencia/mi-bandeja'
import SalidaPage from './modules/correspondencia/salida'
import AcusePage from './modules/correspondencia/acuse'
import DevolucionPage from './modules/correspondencia/devolucion'
import DashboardPage from './modules/dashboard'

function App() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar" element={<RecuperarPassword />} />
      <Route path="/restablecer" element={<RestablecerPassword />} />
      <Route path="/consulta/:folio" element={<ConsultaFolio />} />

      {/* Privadas (requieren sesión) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="catalogo" element={
            <RequireRole roles={['R1', 'R2']}>
              <CatalogoPage />
            </RequireRole>
          } />
          <Route path="usuarios" element={
            <RequireRole roles={['R1']}>
              <UsuariosPage />
            </RequireRole>
          } />
          <Route path="entrada" element={
            <RequireRole roles={['R3', 'R4']}>
              <EntradaPage />
            </RequireRole>
          } />
          <Route path="mi-bandeja" element={
            <RequireRole roles={['R5']}>
              <MiBandejaPage />
            </RequireRole>
          } />
          <Route path="salida" element={<RequireRole roles={['R3', 'R4', 'R5']}><SalidaPage /></RequireRole>} />
          <Route path="acuse" element={<RequireRole roles={['R4']}><AcusePage /></RequireRole>} />
          <Route path="devolucion" element={<RequireRole roles={['R3', 'R4']}><DevolucionPage /></RequireRole>} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
