import { useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../../shared/services/apiClient'

/** HU03 — UI-RECOV-01 (solicitud). Pide el correo y muestra el estado defensivo. */
export default function RecuperarPassword() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [enviado, setEnviado] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await apiClient.post('/auth/recuperar-password', { email })
      setEnviado(true)
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo procesar la solicitud.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between"
      style={{ background: 'linear-gradient(160deg, #f9f9fe 0%, #e8e8ec 55%, #d4e3ff 100%)', color: 'var(--color-on-surface)' }}
    >
      <div className="w-full h-1" style={{ background: 'linear-gradient(90deg, #002449 0%, #125faa 50%, #72adfe 100%)' }} />

      <main className="flex-grow flex items-center justify-center w-full px-4 py-10">
        <div
          className="w-full max-w-md flex flex-col"
          style={{ backgroundColor: 'var(--color-surface-container-lowest)', borderRadius: '12px', border: '1px solid var(--color-outline-variant)', boxShadow: '0 2px 8px rgba(0,36,73,0.07), 0 12px 40px rgba(0,36,73,0.09)', overflow: 'hidden' }}
        >
          {/* Cabecera */}
          <div className="flex flex-col items-center gap-4 px-8 py-7" style={{ background: 'linear-gradient(180deg, #002449 0%, #0a3a6b 100%)', color: '#ffffff' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '32px', fontVariationSettings: '"FILL" 1', color: '#ffffff' }}>lock_reset</span>
            </div>
            <div className="text-center">
              <h1 className="text-lg font-bold leading-snug">Recuperar Contraseña</h1>
              <p className="text-xs mt-1" style={{ color: '#a5c8ff' }}>Te enviaremos un enlace a tu correo</p>
            </div>
          </div>

          <div className="px-8 py-8 flex flex-col gap-5">
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm" style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
                <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
                <p>{error}</p>
              </div>
            )}

            {enviado ? (
              <div className="flex flex-col items-center text-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: 'var(--color-primary-fixed)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '28px', color: 'var(--color-primary)', fontVariationSettings: '"FILL" 1' }}>mark_email_read</span>
                </div>
                <h2 className="text-base font-bold" style={{ color: 'var(--color-on-surface)' }}>Enlace enviado</h2>
                <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
                  Si el correo existe en nuestros registros, recibirás un enlace para restablecer tu contraseña. Revisa tu bandeja (vigencia 1h).
                </p>
                <button onClick={() => { setEnviado(false); setEmail('') }} className="mt-2 text-xs font-medium hover:underline" style={{ color: 'var(--color-secondary)' }}>
                  Intentar con otro correo
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>Correo electrónico</label>
                  <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-lowest)' }}>
                    <div className="px-3 flex items-center justify-center">
                      <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-outline)' }}>mail</span>
                    </div>
                    <input
                      type="email" id="email" value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="usuario@institucion.gob.mx"
                      className="flex-1 bg-transparent border-none outline-none py-2.5 pr-3 text-sm"
                      style={{ color: 'var(--color-on-surface)' }} required
                    />
                  </div>
                </div>
                <button type="submit" disabled={loading}
                  className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-sm font-semibold transition-all disabled:opacity-60"
                  style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary)', boxShadow: loading ? 'none' : '0 2px 8px rgba(10,58,107,0.3)' }}>
                  {loading ? (
                    <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '18px' }}>progress_activity</span><span>Enviando...</span></>
                  ) : (
                    <><span>Enviar enlace</span><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span></>
                  )}
                </button>
              </form>
            )}

            <div className="text-center">
              <Link to="/login" className="text-xs font-medium hover:underline inline-flex items-center gap-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>arrow_back</span>Volver al inicio de sesión
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-5 px-6 text-center text-xs" style={{ color: 'var(--color-on-surface-variant)', borderTop: '1px solid var(--color-outline-variant)', backgroundColor: 'rgba(255,255,255,0.7)' }}>
        © 2025 Sistema Gestor de Correspondencia — INFODF
      </footer>
    </div>
  )
}
