import { useState } from 'react'
import Layout from './shared/components/Layout'
import AuthPage from './modules/auth'
import CatalogoPage from './modules/catalogo'
import EntradaPage from './modules/correspondencia/entrada'
import SalidaPage from './modules/correspondencia/salida'
import AcusePage from './modules/correspondencia/acuse'
import DevolucionPage from './modules/correspondencia/devolucion'

const PAGES = {
  auth: { label: 'Autenticación', component: AuthPage },
  catalogo: { label: 'Catálogos', component: CatalogoPage },
  entrada: { label: 'Entrada', component: EntradaPage },
  salida: { label: 'Salida', component: SalidaPage },
  acuse: { label: 'Acuses', component: AcusePage },
  devolucion: { label: 'Devoluciones', component: DevolucionPage },
}

function App() {
  const [page, setPage] = useState('auth')
  const Active = PAGES[page].component

  return (
    <Layout>
      <nav className="app-nav">
        {Object.entries(PAGES).map(([key, { label }]) => (
          <button key={key} onClick={() => setPage(key)} className={page === key ? 'active' : ''}>
            {label}
          </button>
        ))}
      </nav>
      <Active />
    </Layout>
  )
}

export default App
