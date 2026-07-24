import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './shared/components/Layout'
import ProtectedRoute from './shared/components/ProtectedRoute'
import RequireRole from './shared/components/RequireRole'
import { useAuth } from './shared/hooks/useAuth'
import Login from './modules/auth/Login'
import CatalogoPage from './modules/catalogo'
import UsuariosPage from './modules/usuarios'
import EntradaPage from './modules/correspondencia/entrada'
import SalidaPage from './modules/correspondencia/salida'
import AcusePage from './modules/correspondencia/acuse'
import DevolucionPage from './modules/correspondencia/devolucion'

/** Redirige a la primera sección accesible según el rol del usuario (base HU06). */
function Inicio() {
  const { hasRole } = useAuth()
  const destino =
    hasRole('R1') || hasRole('R2') ? '/catalogo'
      : hasRole('R3') ? '/salida'
        : '/entrada' // R4 (Ventanilla) y R5 (Personal de Área)
  return <Navigate to={destino} replace />
}

function App() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<Login />} />

      {/* Privadas (requieren sesión) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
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
            <RequireRole roles={['R4', 'R5']}>
              <EntradaPage />
            </RequireRole>
          } />
          <Route path="salida" element={<RequireRole roles={['R3', 'R4', 'R5']}><SalidaPage /></RequireRole>} />
          <Route path="acuse" element={<RequireRole roles={['R4']}><AcusePage /></RequireRole>} />
          <Route path="devolucion" element={<RequireRole roles={['R4']}><DevolucionPage /></RequireRole>} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
