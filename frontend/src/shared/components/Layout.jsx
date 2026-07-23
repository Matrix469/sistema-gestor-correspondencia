import { useState } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

/** Layout de la app autenticada: header responsivo con navegación y control de acceso por rol (HU06). */
export default function Layout() {
  const { user, logout, hasRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  // Lista de navegación con control de roles
  const navItems = [
    {
      label: 'Catálogos',
      path: '/catalogo',
      icon: 'folder_open',
      show: hasRole('R1') || hasRole('R2')
    },
    {
      label: 'Entrada',
      path: '/entrada',
      icon: 'inbox',
      show: hasRole('R1') || hasRole('R4') || hasRole('R5')
    },
    {
      label: 'Salida',
      path: '/salida',
      icon: 'send',
      show: hasRole('R1') || hasRole('R3') || hasRole('R4') || hasRole('R5')
    },
    {
      label: 'Acuses',
      path: '/acuse',
      icon: 'assignment_turned_in',
      show: hasRole('R1') || hasRole('R4')
    },
    {
      label: 'Devoluciones',
      path: '/devolucion',
      icon: 'assignment_return',
      show: hasRole('R1') || hasRole('R4')
    }
  ]

  // Obtener el rol principal para mostrarlo de forma legible
  const getRoleBadgeLabel = () => {
    if (hasRole('R1')) return 'Administrador'
    if (hasRole('R2')) return 'Coordinador de Archivos'
    if (hasRole('R3')) return 'Supervisor UC'
    if (hasRole('R4')) return 'Personal UC'
    if (hasRole('R5')) return 'Personal de Área'
    return 'Usuario'
  }

  return (
    <div className="min-h-screen bg-background flex flex-col text-on-surface">
      {/* Header / Navbar */}
      <header className="bg-surface-container-lowest border-b border-outline-variant sticky top-0 z-50 shadow-tonal">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-gutter py-md flex items-center justify-between">
          
          {/* Logo y Título */}
          <div className="flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary" style={{ fontSize: '32px' }}>
              account_balance
            </span>
            <div className="flex flex-col">
              <span className="font-headline-sm text-headline-sm text-primary tracking-tight leading-none">
                Gestor de Correspondencia
              </span>
              <span className="text-[10px] text-on-surface-variant font-medium uppercase tracking-widest mt-1">
                Gobierno Digital
              </span>
            </div>
          </div>

          {/* Navegación Desktop */}
          <nav className="hidden lg:flex items-center gap-sm">
            {navItems
              .filter((item) => item.show)
              .map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center gap-xs px-md py-sm rounded-full font-label-sm text-label-sm transition-all duration-200 ${
                      isActive
                        ? 'bg-primary-container text-on-primary-container font-semibold shadow-sm'
                        : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                )
              })}
          </nav>

          {/* Perfil & Logout Desktop */}
          <div className="hidden lg:flex items-center gap-md border-l border-outline-variant pl-md">
            <div className="flex flex-col items-end">
              <span className="font-body-md text-body-md font-semibold text-on-surface">
                {user?.nombreCompleto || user?.username}
              </span>
              <span className="text-[11px] bg-secondary-container text-on-secondary-container px-sm py-0.5 rounded-full font-medium mt-0.5">
                {getRoleBadgeLabel()}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center p-sm rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/20 transition-all duration-200"
              title="Cerrar sesión"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                logout
              </span>
            </button>
          </div>

          {/* Hamburguesa Móvil */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex items-center justify-center p-sm rounded-full text-on-surface-variant hover:bg-surface-container-high focus:outline-none"
            aria-label="Menú de navegación"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '26px' }}>
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>

        {/* Menú Colapsable Móvil */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-outline-variant bg-surface-container-lowest animate-in slide-in-from-top duration-200">
            <div className="px-margin-mobile py-lg flex flex-col gap-md">
              {/* Info Usuario */}
              <div className="flex items-center gap-md bg-surface-container-low p-md rounded-lg mb-sm">
                <span className="material-symbols-outlined text-outline" style={{ fontSize: '40px' }}>
                  account_circle
                </span>
                <div className="flex flex-col">
                  <span className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    {user?.nombreCompleto || user?.username}
                  </span>
                  <span className="text-xs text-on-surface-variant font-medium mt-0.5">
                    {getRoleBadgeLabel()}
                  </span>
                </div>
              </div>

              {/* Links de Navegación Móvil */}
              <div className="flex flex-col gap-sm">
                {navItems
                  .filter((item) => item.show)
                  .map((item) => {
                    const isActive = location.pathname === item.path
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-md px-md py-sm rounded-lg font-body-md text-body-md transition-all duration-150 ${
                          isActive
                            ? 'bg-primary-container text-on-primary-container font-semibold'
                            : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    )
                  })}
              </div>

              {/* Cerrar Sesión Móvil */}
              <button
                onClick={handleLogout}
                className="mt-md flex items-center justify-center gap-sm bg-error-container/20 text-error hover:bg-error-container/40 font-headline-sm text-headline-sm py-sm rounded-lg transition-colors duration-150 w-full"
              >
                <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                  logout
                </span>
                <span>Cerrar sesión</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-container-max mx-auto w-full px-margin-mobile md:px-gutter py-lg">
        <Outlet />
      </main>
    </div>
  )
}

