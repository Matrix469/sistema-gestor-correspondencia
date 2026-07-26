import { useState } from 'react'
import { useAuth } from '../../shared/hooks/useAuth'
import DashboardAdmin from './DashboardAdmin'
import DashboardCatalogo from './DashboardCatalogo'
import DashboardOperativo from './DashboardOperativo'
import DashboardArea from './DashboardArea'

// HU06 — Visualización del Menú por Rol. Cada rol ve un dashboard específico;
// usuarios multi-rol pueden cambiar de vista con el selector.
const ORDEN = ['R1', 'R2', 'R3', 'R4', 'R5']
const LABELS = {
  R1: { label: 'Administrador', icon: 'shield_person' },
  R2: { label: 'Coordinador', icon: 'folder_special' },
  R3: { label: 'Supervisor UC', icon: 'supervisor_account' },
  R4: { label: 'Personal UC', icon: 'app_registration' },
  R5: { label: 'Personal de Área', icon: 'mark_email_unread' },
}
const VIEWS = {
  R1: DashboardAdmin,
  R2: DashboardCatalogo,
  R3: DashboardOperativo,
  R4: DashboardOperativo,
  R5: DashboardArea,
}

export default function DashboardPage() {
  const { hasRole, user } = useAuth()
  const rolesActivos = ORDEN.filter((r) => hasRole(r))
  const [rolActivo, setRolActivo] = useState(rolesActivos[0] || null)

  if (!rolActivo) return null
  const View = VIEWS[rolActivo]

  const hasSelfHeader = rolActivo === 'R1' || rolActivo === 'R2' || rolActivo === 'R3' || rolActivo === 'R4'

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado genérico solo para vistas que no manejan su propio header */}
      {!hasSelfHeader && (
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
            Hola, {user?.nombreCompleto?.split(' ')[0] || user?.username}
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Panel de control — {LABELS[rolActivo].label}
          </p>
        </div>
      )}

      {/* Selector de vista (criterio multi-rol de la HU06) */}
      {rolesActivos.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {rolesActivos.map((r) => (
            <button key={r} onClick={() => setRolActivo(r)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                backgroundColor: rolActivo === r ? 'var(--color-primary)' : 'var(--color-surface-container-high)',
                color: rolActivo === r ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                boxShadow: rolActivo === r ? '0 2px 8px rgba(0,36,73,0.25)' : 'none',
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: rolActivo === r ? '"FILL" 1' : '"FILL" 0' }}>
                {LABELS[r].icon}
              </span>
              {LABELS[r].label}
            </button>
          ))}
        </div>
      )}

      <View rol={rolActivo} />
    </div>
  )
}
