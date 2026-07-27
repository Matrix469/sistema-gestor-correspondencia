import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'
import StatusBadge from '../../../shared/components/ui/StatusBadge'
import SuccessModal from '../../../shared/components/ui/SuccessModal'
import ConfirmDialog from '../../../shared/components/ConfirmDialog'

// Estados de correspondencia_entrada (CHECK de la BD).
const ESTADOS = {
  REGISTRADA:  { label: 'Registrada',  bg: 'rgba(18,95,170,0.12)',  color: '#125faa', dot: '#125faa' },
  NOTIFICADA:  { label: 'Notificada',  bg: 'rgba(10,58,107,0.12)',  color: '#0a3a6b', dot: '#0a3a6b' },
  RECOGIDA:    { label: 'Recogida',    bg: 'rgba(22,163,74,0.14)',  color: '#15803d', dot: '#16a34a' },
  EN_TRAMITE:  { label: 'En trámite',  bg: 'rgba(202,138,4,0.16)',  color: '#a16207', dot: '#ca8a04' },
  CERRADA:     { label: 'Cerrada',     bg: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)', dot: 'var(--color-outline)' },
}

function indicadoresEntrada(item) {
  const out = []
  if (item.urgente) out.push({ icon: 'bolt', label: 'Urgente', bg: 'rgba(217,119,6,0.14)', color: '#92400e' })
  if (item.confidencial) out.push({ icon: 'lock', label: 'Confidencial', bg: 'rgba(62,27,0,0.14)', color: '#3e1b00' })
  return out
}

// HU11 — Semáforo SLA (días desde la notificación): VERDE ≤4d · AMBAR 5-6d · ROJO ≥7d.
const SLA_CFG = {
  VERDE: { label: 'A tiempo', color: '#15803d', bg: 'rgba(22,163,74,0.14)', icon: 'schedule' },
  AMBAR: { label: 'Por vencer', color: '#a16207', bg: 'rgba(202,138,4,0.16)', icon: 'warning' },
  ROJO: { label: 'Vencido', color: '#dc2626', bg: 'rgba(220,38,38,0.12)', icon: 'priority_high' },
}
function slaBadge(sla) {
  const cfg = SLA_CFG[sla]
  if (!cfg) return null
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
      style={{ backgroundColor: cfg.bg, color: cfg.color, fontSize: '10px', fontWeight: 700, whiteSpace: 'nowrap' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>{cfg.icon}</span>
      {cfg.label}
    </span>
  )
}

/** HU11 — Mi Bandeja (R5): correspondencia notificada a las áreas del usuario + recepción. */
export default function MiBandejaPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [recepcionTarget, setRecepcionTarget] = useState(null)
  const [recepcionLoading, setRecepcionLoading] = useState(false)
  const [successData, setSuccessData] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await apiClient.get('/correspondencia/entrada/mi-bandeja')
      setItems(data || [])
    } catch (err) {
      const status = err?.response?.status
      if (!err?.response) setError('No se pudo conectar con el backend (localhost:8080).')
      else if (status === 401) setError('Tu sesión expiró. Cierra sesión y vuelve a ingresar.')
      else if (status === 403) setError('Tu rol no tiene permiso para acceder a este módulo.')
      else setError(err?.response?.data?.message || `Error del servidor (HTTP ${status}).`)
    }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleRecibir = async () => {
    if (!recepcionTarget) return
    setRecepcionLoading(true)
    try {
      await apiClient.post(`/correspondencia/entrada/${recepcionTarget.id}/recepcion`, {})
      setSuccessData({ folio: recepcionTarget.folio, area: recepcionTarget.areaDestinatariaNombre })
      setRecepcionTarget(null)
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la recepción.')
      setRecepcionTarget(null)
    } finally {
      setRecepcionLoading(false)
    }
  }

  const pendientes = items.filter(i => i.estado === 'NOTIFICADA').length
  const recibidos = items.filter(i => i.estado === 'RECOGIDA').length
  const vencidos = items.filter(i => i.sla === 'ROJO').length

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>Mi Bandeja</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
          Correspondencia notificada a tus áreas. Confirma la recepción al recogerla.
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
          <p>{error}</p>
        </div>
      )}

      <div className="rounded-xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>

        <div className="px-6 py-5 flex items-center justify-between"
          style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
          <div>
            <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '20px', fontWeight: 600, color: 'var(--color-primary)', letterSpacing: '-0.01em' }}>
              Bandeja de Recepción
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
              {pendientes} pendiente{pendientes === 1 ? '' : 's'} · {recibidos} recibido{recibidos === 1 ? '' : 's'}{vencidos > 0 ? ` · ${vencidos} vencido${vencidos === 1 ? '' : 's'}` : ''}
            </p>
          </div>
          <button onClick={fetchData}
            className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{ color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
            <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
            <span className="text-sm">Cargando tu bandeja...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.35 }}>mark_email_unread</span>
            <p className="text-sm text-center">No hay correspondencia pendiente para tus áreas.</p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
                    {['Folio', 'Remitente', 'Asunto', 'Área', 'Estado', 'Fecha', 'Acción'].map(h => (
                      <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}
                      style={{ borderBottom: '1px solid var(--color-outline-variant)' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-container-low)'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}>
                      <td className="px-5 py-3.5">
                        <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>
                          {item.folio}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col">
                          <span className="font-medium text-sm" style={{ color: 'var(--color-on-surface)' }}>{item.remitenteNombre}</span>
                          {item.remitenteInstitucion && (
                            <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{item.remitenteInstitucion}</span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 max-w-xs">
                        <span className="text-sm line-clamp-2" style={{ color: 'var(--color-on-surface)' }}>{item.asunto}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>
                          {item.areaDestinatariaNombre}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-col gap-1">
                          <StatusBadge estado={item.estado} estadosMap={ESTADOS} indicadores={indicadoresEntrada(item)} />
                          {item.estado === 'NOTIFICADA' && slaBadge(item.sla)}
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--color-on-surface-variant)', fontFamily: '"IBM Plex Mono", monospace' }}>
                        {item.fechaRecepcion ? new Date(item.fechaRecepcion).toLocaleDateString('es-MX') : '—'}
                      </td>
                      <td className="px-5 py-3.5">
                        {item.estado === 'NOTIFICADA' && (
                          <button onClick={() => setRecepcionTarget(item)}
                            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                            style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                            <span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: '"FILL" 1' }}>inbox</span>
                            Recibir
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Móvil: Cards */}
            <div className="md:hidden p-4 flex flex-col gap-3">
              {items.map((item) => (
                <div key={item.id} className="p-4 rounded-xl"
                  style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                  <div className="flex justify-between items-start mb-2">
                    <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)' }}>
                      {item.folio}
                    </span>
                    <div className="flex flex-col items-end gap-1">
                      <StatusBadge estado={item.estado} estadosMap={ESTADOS} indicadores={indicadoresEntrada(item)} />
                      {item.estado === 'NOTIFICADA' && slaBadge(item.sla)}
                    </div>
                  </div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{item.remitenteNombre}</p>
                  <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--color-on-surface)' }}>{item.asunto}</p>
                  <div className="flex justify-between items-center mt-3 pt-2" style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>
                      {item.areaDestinatariaNombre}
                    </span>
                    {item.estado === 'NOTIFICADA' && (
                      <button onClick={() => setRecepcionTarget(item)}
                        className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
                        style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '12px', fontVariationSettings: '"FILL" 1' }}>inbox</span>
                        Recibir
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Confirmar recepción */}
      <ConfirmDialog
        open={!!recepcionTarget}
        title="Confirmar recepción"
        icon="inbox"
        message={recepcionTarget ? (<>Confirma que recogiste <strong>{recepcionTarget.folio}</strong> del área <strong>{recepcionTarget.areaDestinatariaNombre}</strong>.</>) : ''}
        confirmText="Confirmar recepción"
        loading={recepcionLoading}
        onConfirm={handleRecibir}
        onCancel={() => { if (!recepcionLoading) setRecepcionTarget(null) }}
      />

      {successData && (
        <SuccessModal
          folio={successData.folio}
          folioLabel="Recepción confirmada"
          rows={[{ label: 'Área', value: successData.area }]}
          onClose={() => setSuccessData(null)}
        />
      )}
    </div>
  )
}
