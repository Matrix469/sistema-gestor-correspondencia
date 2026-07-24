import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'

const ROLE_DEFS = [
  { codigo: 'R1', nombre: 'Administrador', badgeBg: '#EBF5FF', badgeColor: '#0A3A6B', badgeBorder: '#A5C8FF' },
  { codigo: 'R2', nombre: 'Coordinador', badgeBg: '#F0FDF4', badgeColor: '#14532D', badgeBorder: '#BBF7D0' },
  { codigo: 'R3', nombre: 'Supervisor UC', badgeBg: '#FFFBEB', badgeColor: '#92400E', badgeBorder: '#FDE68A' },
  { codigo: 'R4', nombre: 'Personal UC', badgeBg: '#FFF7ED', badgeColor: '#9A3412', badgeBorder: '#FED7AA' },
  { codigo: 'R5', nombre: 'Personal de Área', badgeBg: '#F3F4F6', badgeColor: '#374151', badgeBorder: '#D1D5DB' },
]

function getInitials(name, username) {
  if (name && name.trim()) {
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    return parts[0].substring(0, 2).toUpperCase()
  }
  if (username) return username.substring(0, 2).toUpperCase()
  return 'US'
}

export default function PerfilModal({ isOpen, onClose }) {
  const { user, updateProfile } = useAuth()

  const [activeTab, setActiveTab] = useState('DATOS') // 'DATOS' | 'PASSWORD'
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Campos de formulario
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  // Campos de contraseña
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || '')
      setLastName(user.lastName || '')
      setEmail(user.email || '')
      setPhone(user.phone || '')
    }
  }, [user, isOpen])

  if (!isOpen || !user) return null

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')

    if (activeTab === 'PASSWORD') {
      if (!currentPassword) {
        setError('Ingresa tu contraseña actual para confirmar el cambio.')
        return
      }
      if (!newPassword || newPassword.length < 8) {
        setError('La nueva contraseña debe tener al menos 8 caracteres.')
        return
      }
      if (newPassword !== confirmPassword) {
        setError('La confirmación de la contraseña no coincide.')
        return
      }
    }

    setLoading(true)
    try {
      const payload = {
        firstName,
        lastName,
        email,
        phone,
        ...(activeTab === 'PASSWORD' ? { currentPassword, newPassword } : {}),
      }
      await updateProfile(payload)
      setSuccessMsg('Perfil actualizado correctamente.')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setTimeout(() => {
        setSuccessMsg('')
        onClose()
      }, 1500)
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || 'Error al actualizar el perfil.')
    } finally {
      setLoading(false)
    }
  }

  const initials = getInitials(user.nombreCompleto || `${user.firstName || ''} ${user.lastName || ''}`, user.username)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)' }}>
      <div
        className="w-full max-w-lg rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)' }}
      >
        {/* Cabecera del Modal */}
        <div className="p-6 bg-gradient-to-r from-[#002449] to-[#0a3a6b] text-white flex justify-between items-start">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center text-xl font-bold border border-white/20 text-white shrink-0">
              {initials}
            </div>
            <div>
              <h3 className="text-lg font-bold leading-tight">{user.nombreCompleto || user.username}</h3>
              <p className="text-xs text-[#a5c8ff] font-mono mt-0.5">@{user.username}</p>
              {/* Badges de Roles */}
              <div className="flex flex-wrap gap-1 mt-2">
                {(user.roles || []).map((r) => {
                  const def = ROLE_DEFS.find((x) => x.codigo === r.codigo) || { badgeBg: '#ffffff22', badgeColor: '#ffffff', badgeBorder: 'transparent' }
                  return (
                    <span
                      key={r.codigo}
                      className="px-2 py-0.5 rounded text-[10px] font-bold border"
                      style={{ backgroundColor: def.badgeBg, color: def.badgeColor, borderColor: def.badgeBorder }}
                    >
                      {r.codigo} {def.nombre}
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
            title="Cerrar"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* NAVEGACIÓN PESTAÑAS */}
        <div className="flex border-b border-outline-variant bg-surface-container-low px-6 pt-2">
          <button
            type="button"
            onClick={() => { setActiveTab('DATOS'); setError(''); setSuccessMsg('') }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'DATOS'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">person</span>
            Datos Personales
          </button>
          <button
            type="button"
            onClick={() => { setActiveTab('PASSWORD'); setError(''); setSuccessMsg('') }}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
              activeTab === 'PASSWORD'
                ? 'border-primary text-primary'
                : 'border-transparent text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">lock</span>
            Cambiar Contraseña
          </button>
        </div>

        {/* FORMULARIO Y CONTENIDO */}
        <form onSubmit={handleSave} className="p-6 flex-1 overflow-y-auto space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg text-xs bg-error-container text-on-error-container">
              <span className="material-symbols-outlined text-[16px] text-error">error</span>
              <p>{error}</p>
            </div>
          )}
          {successMsg && (
            <div className="flex items-center gap-2 p-3 rounded-lg text-xs bg-green-50 text-green-800 border border-green-200">
              <span className="material-symbols-outlined text-[16px] text-green-600 font-bold">check_circle</span>
              <p>{successMsg}</p>
            </div>
          )}

          {activeTab === 'DATOS' ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Nombre <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                    Apellidos <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Correo Electrónico <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Teléfono / Extensión
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="55-1234-5678"
                  className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Contraseña Actual <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Nueva Contraseña <span className="text-red-500">*</span> (Mínimo 8 caracteres)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Confirmar Nueva Contraseña <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2 text-sm bg-surface-container-lowest border border-outline-variant rounded-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
                />
              </div>
            </div>
          )}

          {/* Footer de Acciones */}
          <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-transparent border border-outline-variant text-on-surface text-xs font-semibold rounded-lg hover:bg-surface-container-low transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-primary-container text-on-primary text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[16px]">save</span>
                  <span>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
