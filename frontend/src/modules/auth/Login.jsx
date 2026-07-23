import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../shared/hooks/useAuth'

/** HU02-UI — Pantalla de inicio de sesión (diseño base Material Design 3). */
export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Si ya hay sesión activa, redirige al inicio.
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
    <div className="min-h-screen bg-institutional-gradient flex flex-col items-center justify-between text-on-surface">
      <main className="flex-grow flex items-center justify-center w-full p-4 md:p-6">
        {/* Login Card */}
        <div className="bg-surface-container-lowest w-full max-w-md rounded-lg shadow-tonal border border-surface-variant p-6 md:p-8 flex flex-col gap-6">
          {/* Header */}
          <div className="flex flex-col items-center gap-4 border-b border-surface-variant pb-4">
            <div className="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center">
              <span className="material-symbols-outlined text-on-surface-variant" style={{ fontSize: '32px' }}>
                account_balance
              </span>
            </div>
            <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary text-center">
              Sistema Gestor de Correspondencia
            </h1>
          </div>

          {/* Error message */}
          {error && (
            <div className="bg-error-container text-on-error-container rounded px-4 py-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-error">error</span>
              <p className="font-body-md text-body-md">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* Username */}
            <div className="flex flex-col gap-1">
              <label htmlFor="username" className="font-label-sm text-label-sm text-on-surface-variant">
                Usuario
              </label>
              <div className="relative flex items-center w-full border border-surface-variant rounded bg-surface-container-lowest input-ring-transition overflow-hidden">
                <div className="pl-4 flex items-center justify-center">
                  <span className="material-symbols-outlined text-outline">person</span>
                </div>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingresa tu usuario"
                  className="w-full bg-transparent border-none focus:ring-0 font-body-md text-body-md text-on-surface py-2 px-3"
                  required
                  autoComplete="username"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label htmlFor="password" className="font-label-sm text-label-sm text-on-surface-variant">
                Contraseña
              </label>
              <div className="relative flex items-center w-full border border-surface-variant rounded bg-surface-container-lowest input-ring-transition overflow-hidden">
                <div className="pl-4 flex items-center justify-center">
                  <span className="material-symbols-outlined text-outline">lock</span>
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent border-none focus:ring-0 font-body-md text-body-md text-on-surface py-2 px-3"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="pr-4 pl-2 flex items-center justify-center text-outline hover:text-on-surface transition-colors focus:outline-none"
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  <span className="material-symbols-outlined">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {/* Forgot password (reservado para HU03) */}
            <div className="flex justify-end">
              <a href="#" className="font-label-sm text-label-sm text-primary hover:text-secondary transition-colors underline-offset-4 hover:underline">
                ¿Olvidaste tu contraseña?
              </a>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-2 bg-primary-container text-on-primary font-headline-sm text-headline-sm py-2 px-4 rounded flex items-center justify-center gap-2 hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-secondary-container focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <span>{loading ? 'Ingresando...' : 'Iniciar Sesión'}</span>
              <span className="material-symbols-outlined">login</span>
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-background w-full border-t border-outline-variant text-secondary font-body-md text-body-md">
        <div className="w-full py-4 px-4 flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto gap-4">
          <div className="text-on-surface-variant text-center md:text-left">
            © 2024 Sistema Gestor de Correspondencia - Nombre de la Institución
          </div>
          <div className="flex items-center gap-4">
            <a href="#" className="text-on-surface-variant hover:text-secondary transition-colors">Privacidad</a>
            <a href="#" className="text-on-surface-variant hover:text-secondary transition-colors">Soporte</a>
            <a href="#" className="text-on-surface-variant hover:text-secondary transition-colors">Términos</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
