import { useEffect, useState } from 'react'
import apiClient from '../../shared/services/apiClient'
import { KpiCard, AccesosRapidos, LoadingState, ErrorState } from './components'

const ROLES_LABEL = {
  R1: 'Administrador', R2: 'Coordinador', R3: 'Supervisor UC', R4: 'Personal UC', R5: 'Personal de Área',
}

/** HU06 — Dashboard del Administrador (R1): usuarios por estado y por rol. */
export default function DashboardAdmin() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiClient.get('/users/resumen')
      .then(({ data }) => { if (alive) setData(data) })
      .catch((err) => { if (alive) setError(err?.response?.data?.message || 'No se pudo cargar el resumen de usuarios.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading) return <LoadingState label="Cargando métricas de usuarios..." />
  if (error) return <ErrorState message={error} />
  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon="group" label="Usuarios totales" value={data.total} accent="#0a3a6b" bg="rgba(10,58,107,0.10)" />
        <KpiCard icon="check_circle" label="Activos" value={data.porEstado?.ACTIVE ?? 0} accent="#15803d" bg="rgba(22,163,74,0.14)" />
        <KpiCard icon="block" label="Bloqueados" value={data.porEstado?.BLOCKED ?? 0} accent="#dc2626" bg="rgba(220,38,38,0.12)" />
        <KpiCard icon="pause_circle" label="Inactivos" value={data.porEstado?.INACTIVE ?? 0} accent="#475569" bg="rgba(100,116,139,0.14)" />
      </div>

      <div className="rounded-xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
        <div className="px-6 py-4" style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
          <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '18px', fontWeight: 600, color: 'var(--color-primary)' }}>Distribución por rol</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Asignaciones de roles vigentes en el sistema</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-5">
          {Object.entries(ROLES_LABEL).map(([k, label]) => (
            <div key={k} className="rounded-lg p-4 flex flex-col gap-1"
              style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
              <span className="text-xs font-bold" style={{ color: 'var(--color-secondary)' }}>{k}</span>
              <span className="text-2xl font-bold" style={{ color: 'var(--color-on-surface)' }}>{data.porRol?.[k] ?? 0}</span>
              <span className="text-[11px]" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      <AccesosRapidos items={[
        { to: '/usuarios', icon: 'manage_accounts', label: 'Gestionar usuarios' },
        { to: '/catalogo', icon: 'folder_open', label: 'Catálogos' },
      ]} />
    </div>
  )
}
