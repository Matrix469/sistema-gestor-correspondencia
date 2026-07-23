import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './shared/components/Layout'
import ProtectedRoute from './shared/components/ProtectedRoute'
import Login from './modules/auth/Login'
import CatalogoPage from './modules/catalogo'
import EntradaPage from './modules/correspondencia/entrada'
import SalidaPage from './modules/correspondencia/salida'
import AcusePage from './modules/correspondencia/acuse'
import DevolucionPage from './modules/correspondencia/devolucion'

function App() {
  return (
    <Routes>
      {/* Pública */}
      <Route path="/login" element={<Login />} />

      {/* Privadas (requieren sesión) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/catalogo" replace />} />
          <Route path="catalogo" element={<CatalogoPage />} />
          <Route path="entrada" element={<EntradaPage />} />
          <Route path="salida" element={<SalidaPage />} />
          <Route path="acuse" element={<AcusePage />} />
          <Route path="devolucion" element={<DevolucionPage />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
