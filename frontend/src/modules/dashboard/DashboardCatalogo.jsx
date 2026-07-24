import { useEffect, useState } from 'react'
import apiClient from '../../shared/services/apiClient'
import { KpiCard, AccesosRapidos, LoadingState, ErrorState } from './components'

/** HU06 — Dashboard del Coordinador de Archivos (R2): estado del catálogo (SIA). */
export default function DashboardCatalogo() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiClient.get('/catalogo/series/resumen')
      .then(({ data }) => { if (alive) setData(data) })
      .catch((err) => { if (alive) setError(err?.response?.data?.message || 'No se pudo cargar el resumen del catálogo.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading) return <LoadingState label="Cargando catálogo..." />
  if (error) return <ErrorState message={error} />
  if (!data) return null

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard icon="folder_special" label="Series totales" value={data.seriesTotal} accent="#0a3a6b" bg="rgba(10,58,107,0.10)" />
        <KpiCard icon="folder_open" label="Series activas" value={data.seriesActivas} accent="#15803d" bg="rgba(22,163,74,0.14)" />
        <KpiCard icon="drive_folder_upload" label="Subseries" value={data.subseriesTotal} accent="#125faa" bg="rgba(18,95,170,0.12)" />
        <KpiCard icon="checklist" label="Subseries activas" value={data.subseriesActivas} accent="#15803d" bg="rgba(22,163,74,0.14)" />
        <KpiCard icon="domain" label="Áreas" value={data.areasTotal} accent="#a16207" bg="rgba(202,138,4,0.16)" />
      </div>

      <div className="rounded-xl p-5 flex items-start gap-3 text-sm"
        style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface-variant)' }}>
        <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-secondary)' }}>info</span>
        <p>El catálogo documental (SIA) alimenta el registro de correspondencia. Mantén series y subseries actualizadas para una clasificación correcta.</p>
      </div>

      <AccesosRapidos items={[
        { to: '/catalogo', icon: 'folder_open', label: 'Gestionar catálogo' },
      ]} />
    </div>
  )
}
