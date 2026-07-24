import { useState, useRef, useEffect } from 'react'
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import PerfilModal from './PerfilModal'

/**
 * Layout principal — diseño base institucional
 * Estructura: SideNavBar fija (w-64, desktop) + TopNavBar + Main Canvas
 * En móvil: SideNavBar oculta → Drawer lateral con overlay
 */
export default function Layout() {
  const { user, logout, hasRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Estados para Mi Perfil y Dropdown Menu
  const [isPerfilModalOpen, setIsPerfilModalOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const dropdownRef = useRef(null)

  const handleLogout = async () => {
    setUserMenuOpen(false)
    await logout()
    navigate('/login', { replace: true })
  }

  const handleOpenPerfil = () => {
    setUserMenuOpen(false)
    if (setDrawerOpen) setDrawerOpen(false)
    setIsPerfilModalOpen(true)
  }

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Lista de navegación con control de roles
  const navItems = [
    {
      label: 'Panel',
      path: '/dashboard',
      icon: 'space_dashboard',
      show: true
    },
    {
      label: 'Catálogos',
      path: '/catalogo',
      icon: 'folder_open',
      show: hasRole('R1') || hasRole('R2')
    },
    {
      label: 'Usuarios',
      path: '/usuarios',
      icon: 'manage_accounts',
      show: hasRole('R1')
    },
    {
      label: 'Entrada',
      path: '/entrada',
      icon: 'inbox',
      show: hasRole('R3') || hasRole('R4')
    },
    {
      label: 'Mi Bandeja',
      path: '/mi-bandeja',
      icon: 'mark_email_unread',
      show: hasRole('R5')
    },
    {
      label: 'Salida',
      path: '/salida',
      icon: 'send',
      show: hasRole('R3') || hasRole('R4') || hasRole('R5')
    },
    {
      label: 'Acuses',
      path: '/acuse',
      icon: 'assignment_turned_in',
      show: hasRole('R4')
    },
    {
      label: 'Devoluciones',
      path: '/devolucion',
      icon: 'assignment_return',
      show: hasRole('R4')
    }
  ]

  const getRoleBadgeLabel = () => {
    if (hasRole('R1')) return 'Administrador'
    if (hasRole('R2')) return 'Coordinador de Archivos'
    if (hasRole('R3')) return 'Supervisor UC'
    if (hasRole('R4')) return 'Personal UC'
    if (hasRole('R5')) return 'Personal de Área'
    return 'Usuario'
  }

  // Etiqueta de la página activa (para TopNavBar)
  const getPageTitle = () => {
    const match = navItems.find((i) => location.pathname.startsWith(i.path))
    return match?.label ?? 'Inicio'
  }

  const visibleNav = navItems.filter((i) => i.show)

  /** Componente de link de navegación */
  const NavLink = ({ item, onClick }) => {
    const isActive = location.pathname.startsWith(item.path)
    return (
      <Link
        to={item.path}
        onClick={onClick}
        className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-200 group ${
          isActive
            ? 'bg-secondary-container text-on-secondary-container font-semibold'
            : 'text-on-surface-variant hover:bg-surface-container-high hover:text-primary'
        }`}
      >
        <span
          className="material-symbols-outlined shrink-0"
          style={{ fontSize: '20px', fontVariationSettings: isActive ? '"FILL" 1' : '"FILL" 0' }}
        >
          {item.icon}
        </span>
        <span className="text-sm font-medium">{item.label}</span>
      </Link>
    )
  }

  /** Bloque de SideNavBar */
  const SideContent = ({ onClose }) => (
    <div className="flex flex-col h-full">
      {/* ── Header ── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-outline-variant">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: '#0a3a6b' }}
        >
          <span className="material-symbols-outlined text-white" style={{ fontSize: '20px', fontVariationSettings: '"FILL" 1' }}>
            account_balance
          </span>
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-bold text-primary truncate leading-tight">
            Admin Central
          </span>
          <span className="text-xs text-on-surface-variant truncate">
            Gestor de Correspondencia
          </span>
        </div>
        {/* Botón cerrar drawer en móvil */}
        {onClose && (
          <button
            onClick={onClose}
            className="ml-auto p-1 rounded-full text-on-surface-variant hover:bg-surface-container-high"
            aria-label="Cerrar menú"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
          </button>
        )}
      </div>

      {/* ── Info del usuario (Clickeable para abrir Perfil) ── */}
      <div
        onClick={handleOpenPerfil}
        className="px-4 py-3 border-b border-outline-variant cursor-pointer hover:bg-surface-container-high/60 transition-colors"
        title="Ver/Editar mi perfil"
      >
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center shrink-0 text-primary font-bold text-xs border border-outline-variant">
            {user?.nombreCompleto ? user.nombreCompleto.substring(0, 2).toUpperCase() : (user?.username?.substring(0, 2).toUpperCase() || 'US')}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-xs font-semibold text-on-surface truncate">
              {user?.nombreCompleto || user?.username}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium mt-0.5 truncate"
              style={{ backgroundColor: '#72adfe', color: '#004078', fontSize: '10px' }}
            >
              {getRoleBadgeLabel()}
            </span>
          </div>
          <span className="material-symbols-outlined ml-auto text-on-surface-variant text-[16px]">chevron_right</span>
        </div>
      </div>

      {/* ── Navegación principal ── */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {visibleNav.map((item) => (
          <NavLink key={item.path} item={item} onClick={onClose} />
        ))}
      </nav>

      {/* ── Footer ── */}
      <div className="px-3 py-4 border-t border-outline-variant space-y-1">
        <a
          href="#"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-primary transition-colors text-sm"
        >
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '20px' }}>support_agent</span>
          <span className="font-medium">Soporte</span>
        </a>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-error hover:bg-error-container transition-colors text-sm"
        >
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '20px' }}>logout</span>
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--color-background)' }}>

      {/* SIDEBAR DESKTOP */}
      <aside
        className="hidden md:flex flex-col w-64 shrink-0 fixed left-0 top-0 bottom-0 z-40 shadow-nav"
        style={{
          backgroundColor: 'var(--color-surface-container-low)',
          borderRight: '1px solid var(--color-outline-variant)'
        }}
      >
        <SideContent />
      </aside>

      {/* DRAWER MÓVIL */}
      {drawerOpen && (
        <>
          <div
            className="fixed inset-0 z-50 md:hidden"
            style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            className="fixed left-0 top-0 bottom-0 w-72 z-50 md:hidden flex flex-col shadow-xl"
            style={{
              backgroundColor: 'var(--color-surface-container-low)',
              borderRight: '1px solid var(--color-outline-variant)',
              animation: 'slideInLeft 0.25s ease'
            }}
          >
            <SideContent onClose={() => setDrawerOpen(false)} />
          </div>
        </>
      )}

      {/* MAIN WRAPPER */}
      <div className="flex flex-col flex-1 min-w-0 md:ml-64">

        {/* TOP NAV BAR */}
        <header
          className="sticky top-0 z-40 flex items-center justify-between h-16 px-4 md:px-6"
          style={{
            backgroundColor: 'var(--color-surface)',
            borderBottom: '1px solid var(--color-outline-variant)',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)'
          }}
        >
          {/* Izquierda: Hamburguesa (móvil) + Título */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setDrawerOpen(true)}
              className="md:hidden flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
              aria-label="Abrir menú"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '24px' }}>menu</span>
            </button>
            <h1 className="text-base md:text-lg font-semibold text-primary leading-none">
              {getPageTitle()}
            </h1>
          </div>

          {/* Derecha: Búsqueda + Notificaciones + Avatar con Dropdown */}
          <div className="flex items-center gap-2 md:gap-3">
            {/* Búsqueda global */}
            <div className="relative hidden lg:flex items-center w-56 xl:w-64">
              <span
                className="material-symbols-outlined absolute left-3 text-outline pointer-events-none"
                style={{ fontSize: '18px' }}
              >
                search
              </span>
              <input
                type="text"
                placeholder="Buscar folio, remitente…"
                className="w-full pl-9 pr-3 py-1.5 text-sm rounded-full border focus:outline-none transition"
                style={{
                  backgroundColor: 'var(--color-surface-container-low)',
                  borderColor: 'var(--color-outline-variant)',
                  color: 'var(--color-on-surface)',
                }}
              />
            </div>

            {/* Notificaciones */}
            <button
              className="relative flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
              aria-label="Notificaciones"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>notifications</span>
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
                style={{ backgroundColor: 'var(--color-error)' }}
              />
            </button>

            {/* Configuración */}
            <button
              onClick={handleOpenPerfil}
              className="hidden md:flex items-center justify-center w-9 h-9 rounded-full text-on-surface-variant hover:bg-surface-container-high transition-colors"
              aria-label="Configuración"
              title="Mi perfil y ajustes"
            >
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>settings</span>
            </button>

            {/* Avatar con Dropdown Menu */}
            <div className="relative pl-2 border-l border-outline-variant" ref={dropdownRef}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-lg hover:bg-surface-container-high transition-colors text-left"
                aria-label="Menú de usuario"
              >
                <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary font-bold text-xs flex items-center justify-center shrink-0">
                  {user?.nombreCompleto ? user.nombreCompleto.substring(0, 2).toUpperCase() : (user?.username?.substring(0, 2).toUpperCase() || 'US')}
                </div>
                <div className="hidden md:flex flex-col leading-tight">
                  <span className="text-xs font-semibold text-on-surface">
                    {user?.nombreCompleto?.split(' ')[0] || user?.username}
                  </span>
                  <span className="text-[10px] text-on-surface-variant">
                    {getRoleBadgeLabel()}
                  </span>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant text-[18px]">
                  {userMenuOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {/* DROPDOWN MENU */}
              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-surface-container-lowest border border-outline-variant shadow-xl py-2 z-50 text-on-surface animate-in fade-in zoom-in-95 duration-150">
                  <div className="px-4 py-3 border-b border-outline-variant bg-surface-container-low">
                    <p className="text-xs font-bold text-on-surface truncate">
                      {user?.nombreCompleto || user?.username}
                    </p>
                    <p className="text-[11px] text-on-surface-variant font-mono truncate">
                      @{user?.username} • {user?.email || 'Sin correo'}
                    </p>
                    <span className="inline-block mt-1.5 text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#72adfe]/20 text-[#004078]">
                      {getRoleBadgeLabel()}
                    </span>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={handleOpenPerfil}
                      className="w-full px-4 py-2.5 text-xs font-semibold flex items-center gap-2.5 text-on-surface hover:bg-surface-container-high transition-colors"
                    >
                      <span className="material-symbols-outlined text-secondary text-[18px]">person</span>
                      <span>Mi Perfil y Seguridad</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-outline-variant">
                    <button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-xs font-semibold flex items-center gap-2.5 text-error hover:bg-error-container/30 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">logout</span>
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* MAIN CANVAS */}
        <main
          className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"
          style={{ backgroundColor: 'var(--color-background)' }}
        >
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>

      {/* MODAL MI PERFIL */}
      <PerfilModal isOpen={isPerfilModalOpen} onClose={() => setIsPerfilModalOpen(false)} />

      {/* Animación slideIn para el drawer */}
      <style>{`
        @keyframes slideInLeft {
          from { transform: translateX(-100%); }
          to   { transform: translateX(0); }
        }
      `}</style>
    </div>
  )
}
