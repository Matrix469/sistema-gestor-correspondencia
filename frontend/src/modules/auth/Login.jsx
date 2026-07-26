import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/hooks/useAuth'

/** HU02-UI — Pantalla de inicio de sesión. Diseño base institucional Material Design 3. */
export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login({ username, password })
      navigate('/', { replace: true })
    } catch (err) {
      const apiMsg = err.response?.data?.message || err.response?.data?.error
      setError(apiMsg || 'Usuario o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between"
      style={{
        background: 'linear-gradient(160deg, #f9f9fe 0%, #e8e8ec 55%, #d4e3ff 100%)',
        color: 'var(--color-on-surface)'
      }}
    >
      {/* ── Barra superior institucional ── */}
      <div
        className="w-full h-1"
        style={{ background: 'linear-gradient(90deg, #002449 0%, #125faa 50%, #72adfe 100%)' }}
      />

      <main className="flex-grow flex items-center justify-center w-full px-4 py-10">
        {/* ── Login Card ── */}
        <div
          className="w-full max-w-md flex flex-col"
          style={{
            backgroundColor: 'var(--color-surface-container-lowest)',
            borderRadius: '12px',
            border: '1px solid var(--color-outline-variant)',
            boxShadow: '0 2px 8px rgba(0,36,73,0.07), 0 12px 40px rgba(0,36,73,0.09)',
            overflow: 'hidden'
          }}
        >
          {/* ── Cabecera ── */}
          <div
            className="flex flex-col items-center gap-4 px-8 py-7"
            style={{
              background: 'linear-gradient(180deg, #002449 0%, #0a3a6b 100%)',
              color: '#ffffff'
            }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}
            >
              <span
                className="material-symbols-outlined"
                style={{ fontSize: '32px', fontVariationSettings: '"FILL" 1', color: '#ffffff' }}
              >
                account_balance
              </span>
            </div>
            <div className="text-center">
              <h1 className="text-lg font-bold leading-snug" style={{ color: '#ffffff' }}>
                Sistema Gestor de Correspondencia
              </h1>
              <p className="text-xs mt-1" style={{ color: '#a5c8ff' }}>
                Acceso institucional — INFODF
              </p>
            </div>
          </div>

          {/* ── Formulario ── */}
          <div className="px-8 py-8 flex flex-col gap-5">

            {/* Mensaje de error */}
            {error && (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm"
                style={{
                  backgroundColor: 'var(--color-error-container)',
                  color: 'var(--color-on-error-container)'
                }}
              >
                <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>
                  error
                </span>
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">

              {/* Campo: Usuario */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="username"
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-on-surface-variant)' }}
                >
                  Usuario
                </label>
                <div
                  className="flex items-center rounded-lg overflow-hidden transition-all duration-200 input-ring-transition"
                  style={{
                    border: '1px solid var(--color-outline-variant)',
                    backgroundColor: 'var(--color-surface-container-lowest)'
                  }}
                >
                  <div className="px-3 flex items-center justify-center">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: '20px', color: 'var(--color-outline)' }}
                    >
                      person
                    </span>
                  </div>
                  <input
                    type="text"
                    id="username"
                    name="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingresa tu usuario"
                    className="flex-1 bg-transparent border-none outline-none py-2.5 pr-3 text-sm"
                    style={{ color: 'var(--color-on-surface)' }}
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              {/* Campo: Contraseña */}
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: 'var(--color-on-surface-variant)' }}
                >
                  Contraseña
                </label>
                <div
                  className="flex items-center rounded-lg overflow-hidden transition-all duration-200 input-ring-transition"
                  style={{
                    border: '1px solid var(--color-outline-variant)',
                    backgroundColor: 'var(--color-surface-container-lowest)'
                  }}
                >
                  <div className="px-3 flex items-center justify-center">
                    <span
                      className="material-symbols-outlined"
                      style={{ fontSize: '20px', color: 'var(--color-outline)' }}
                    >
                      lock
                    </span>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="flex-1 bg-transparent border-none outline-none py-2.5 text-sm"
                    style={{ color: 'var(--color-on-surface)' }}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="px-3 flex items-center justify-center transition-colors"
                    style={{ color: 'var(--color-outline)' }}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              {/* ¿Olvidaste tu contraseña? */}
              <div className="flex justify-end -mt-1">
                <Link
                  to="/recuperar"
                  className="text-xs font-medium transition-colors hover:underline underline-offset-4"
                  style={{ color: 'var(--color-secondary)' }}
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>

              {/* Botón de ingreso */}
              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-sm font-semibold transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--color-primary-container)',
                  color: 'var(--color-on-primary)',
                  boxShadow: loading ? 'none' : '0 2px 8px rgba(10,58,107,0.3)'
                }}
                onMouseEnter={(e) => { if (!loading) e.currentTarget.style.opacity = '0.9' }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = '1' }}
              >
                {loading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Ingresando...</span>
                  </>
                ) : (
                  <>
                    <span>Iniciar Sesión</span>
                    <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>login</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </main>

      {/* ── Footer ── */}
      <footer
        className="w-full py-5 px-6 flex flex-col md:flex-row justify-between items-center gap-3 text-xs"
        style={{
          color: 'var(--color-on-surface-variant)',
          borderTop: '1px solid var(--color-outline-variant)',
          backgroundColor: 'rgba(255,255,255,0.7)'
        }}
      >
        <span>© 2025 Sistema Gestor de Correspondencia — INFODF</span>
        <div className="flex items-center gap-5">
          <a href="#" className="hover:underline underline-offset-4 transition-colors" style={{ color: 'var(--color-on-surface-variant)' }}>Privacidad</a>
          <a href="#" className="hover:underline underline-offset-4 transition-colors" style={{ color: 'var(--color-on-surface-variant)' }}>Soporte</a>
          <a href="#" className="hover:underline underline-offset-4 transition-colors" style={{ color: 'var(--color-on-surface-variant)' }}>Términos</a>
        </div>
      </footer>
    </div>
  )
}
