import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import apiClient from '../../shared/services/apiClient'

/** HU03 — UI-RECOV-01 (restablecimiento). Lee ?token=, valida patrón fuerte y actualiza. */
export default function RestablecerPassword() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = params.get('token') || ''

  const [nueva, setNueva] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [ok, setOk] = useState(false)

  const reqs = {
    longitud: nueva.length >= 8,
    mayusMin: /[a-z]/.test(nueva) && /[A-Z]/.test(nueva),
    numero: /\d/.test(nueva),
    especial: /[!@#$%^&*]/.test(nueva),
  }
  const cumplidos = Object.values(reqs).filter(Boolean).length
  const fortaleza = cumplidos <= 1 ? 'Débil' : cumplidos <= 3 ? 'Media' : 'Fuerte'
  const fortColor = cumplidos <= 1 ? '#dc2626' : cumplidos <= 3 ? '#ca8a04' : '#15803d'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!token) { setError('Falta el token. Usa el enlace enviado a tu correo.'); return }
    if (nueva !== confirmar) { setError('Las contraseñas no coinciden.'); return }
    if (cumplidos < 4) { setError('La contraseña no cumple todos los requisitos.'); return }
    setLoading(true)
    try {
      await apiClient.post('/auth/restablecer-password', { token, nueva, confirmar })
      setOk(true)
      setTimeout(() => navigate('/login', { replace: true }), 2500)
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo restablecer la contraseña.')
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
              <span className="material-symbols-outlined" style={{ fontSize: '32px', fontVariationSettings: '"FILL" 1', color: '#ffffff' }}>shield_lock</span>
            </div>
            <div className="text-center">
              <h1 className="text-lg font-bold leading-snug">Restablecer Contraseña</h1>
              <p className="text-xs mt-1" style={{ color: '#a5c8ff' }}>Define una contraseña segura</p>
            </div>
          </div>

          <div className="px-8 py-8 flex flex-col gap-5">
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-lg text-sm" style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
                <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
                <p>{error}</p>
              </div>
            )}

            {ok ? (
              <div className="flex flex-col items-center text-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(22,163,74,0.14)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '28px', color: '#15803d', fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                </div>
                <h2 className="text-base font-bold" style={{ color: 'var(--color-on-surface)' }}>Contraseña actualizada</h2>
                <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>Ya puedes iniciar sesión con tu nueva contraseña. Redirigiendo…</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Nueva contraseña */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="nueva" className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>Nueva contraseña</label>
                  <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-lowest)' }}>
                    <div className="px-3"><span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-outline)' }}>lock</span></div>
                    <input type={showPwd ? 'text' : 'password'} id="nueva" value={nueva}
                      onChange={(e) => setNueva(e.target.value)} placeholder="••••••••"
                      className="flex-1 bg-transparent border-none outline-none py-2.5 text-sm"
                      style={{ color: 'var(--color-on-surface)' }} required />
                    <button type="button" onClick={() => setShowPwd((v) => !v)} className="px-3" style={{ color: 'var(--color-outline)' }} aria-label="Mostrar/Ocultar">
                      <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>{showPwd ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                {/* Medidor de fortaleza */}
                {nueva && (
                  <div className="flex flex-col gap-2">
                    <div className="flex justify-between text-xs">
                      <span style={{ color: 'var(--color-on-surface-variant)' }}>Fortaleza</span>
                      <span style={{ color: fortColor, fontWeight: 600 }}>{fortaleza}</span>
                    </div>
                    <div className="flex gap-1.5 h-1.5">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="flex-1 rounded-full transition-all"
                          style={{ backgroundColor: i < cumplidos ? fortColor : 'var(--color-surface-container-high)' }} />
                      ))}
                    </div>
                  </div>
                )}

                {/* Checklist */}
                <ul className="flex flex-col gap-1.5 text-xs p-3 rounded-lg" style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                  {[
                    { ok: reqs.longitud, label: 'Al menos 8 caracteres' },
                    { ok: reqs.mayusMin, label: 'Una mayúscula y minúscula' },
                    { ok: reqs.numero, label: 'Un número' },
                    { ok: reqs.especial, label: 'Un carácter especial (!@#$%^&*)' },
                  ].map((r) => (
                    <li key={r.label} className="flex items-center gap-2" style={{ color: r.ok ? '#15803d' : 'var(--color-on-surface-variant)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '16px', color: r.ok ? '#15803d' : 'var(--color-outline)' }}>
                        {r.ok ? 'check_circle' : 'radio_button_unchecked'}
                      </span>
                      {r.label}
                    </li>
                  ))}
                </ul>

                {/* Confirmar */}
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="confirmar" className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>Confirmar contraseña</label>
                  <div className="flex items-center rounded-lg overflow-hidden" style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-lowest)' }}>
                    <div className="px-3"><span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-outline)' }}>lock</span></div>
                    <input type={showPwd ? 'text' : 'password'} id="confirmar" value={confirmar}
                      onChange={(e) => setConfirmar(e.target.value)} placeholder="••••••••"
                      className="flex-1 bg-transparent border-none outline-none py-2.5 text-sm"
                      style={{ color: 'var(--color-on-surface)' }} required />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg text-sm font-semibold transition-all disabled:opacity-60"
                  style={{ backgroundColor: 'var(--color-primary-container)', color: 'var(--color-on-primary)', boxShadow: loading ? 'none' : '0 2px 8px rgba(10,58,107,0.3)' }}>
                  {loading ? (
                    <><span className="material-symbols-outlined animate-spin" style={{ fontSize: '18px' }}>progress_activity</span><span>Guardando...</span></>
                  ) : (
                    <><span>Restablecer contraseña</span><span className="material-symbols-outlined" style={{ fontSize: '18px' }}>arrow_forward</span></>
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
