import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'
import { inputBase } from '../../../shared/utils/styles'
import Field from '../../../shared/components/ui/Field'
import SuccessModal from '../../../shared/components/ui/SuccessModal'
import ConfirmDialog from '../../../shared/components/ConfirmDialog'

/** HU12 + HU13 — Acuse de Recibo: recibir el acuse y entregarlo al área (cierre de ciclo). */
export default function AcusePage() {
  const [activeView, setActiveView] = useState('recibir')
  const [salidas, setSalidas] = useState([])
  const [pendientes, setPendientes] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successData, setSuccessData] = useState(null)

  // HU12 — recibir acuse
  const [correspondenciaSalidaId, setCorrespondenciaSalidaId] = useState('')
  const [nombreQuienRecibio, setNombreQuienRecibio] = useState('')
  const [fechaEntregaDestinatario, setFechaEntregaDestinatario] = useState('')
  const [firmaDigitalizadaUrl, setFirmaDigitalizadaUrl] = useState('')
  const [observaciones, setObservaciones] = useState('')

  // HU13 — entregar al área
  const [entregaTarget, setEntregaTarget] = useState(null)
  const [entregaObs, setEntregaObs] = useState('')
  const [entregaLoading, setEntregaLoading] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    const [salRes, pendRes] = await Promise.allSettled([
      apiClient.get('/correspondencia/salida/bandeja'),
      apiClient.get('/correspondencia/acuse/pendientes'),
    ])
    if (salRes.status === 'fulfilled') {
      setSalidas((salRes.value.data || []).filter(s => s.estado === 'EN_RUTA' || s.estado === 'ENTREGADO'))
    }
    if (pendRes.status === 'fulfilled') setPendientes(pendRes.value.data || [])
    const fallida = salRes.status === 'rejected' ? salRes.reason : pendRes.status === 'rejected' ? pendRes.reason : null
    if (fallida) {
      const status = fallida?.response?.status
      if (!fallida?.response) setError('No se pudo conectar con el backend (localhost:8080).')
      else if (status === 401) setError('Tu sesion expiro. Cierra sesion y vuelve a ingresar.')
      else if (status === 403) setError('Tu rol no tiene permiso para acceder a este modulo.')
      else setError(fallida?.response?.data?.message || `Error del servidor (HTTP ${status}).`)
    }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await apiClient.post('/correspondencia/acuse', {
        correspondenciaSalidaId: parseInt(correspondenciaSalidaId, 10),
        nombreQuienRecibio,
        fechaEntregaDestinatario: fechaEntregaDestinatario || null,
        firmaDigitalizadaUrl,
        observaciones,
      })
      setSuccessData(data)
      setCorrespondenciaSalidaId(''); setNombreQuienRecibio(''); setFechaEntregaDestinatario('')
      setFirmaDigitalizadaUrl(''); setObservaciones('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar el acuse.')
    }
  }

  const handleEntregar = async () => {
    if (!entregaTarget) return
    setEntregaLoading(true)
    try {
      const { data } = await apiClient.post(
        `/correspondencia/acuse/${entregaTarget.acuseId}/entrega-area`,
        { observaciones: entregaObs || null }
      )
      setSuccessData({ ...data, _tipo: 'entrega' })
      setEntregaTarget(null); setEntregaObs('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la entrega al área.')
      setEntregaTarget(null)
    } finally {
      setEntregaLoading(false)
    }
  }

  // Vista: Recibir acuse (HU12)
  const recibirContent = (
    <form onSubmit={handleSubmit} className="rounded-xl p-6 flex flex-col gap-4"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <Field label="Correspondencia de salida" id="salida" required>
        <select id="salida" value={correspondenciaSalidaId} onChange={e => setCorrespondenciaSalidaId(e.target.value)} style={inputBase} required>
          <option value="">-- Seleccionar (en ruta / entregado) --</option>
          {salidas.map(s => (
            <option key={s.id} value={s.id}>{s.numeroControl} - {s.destinatarioNombre}</option>
          ))}
        </select>
      </Field>
      <Field label="Nombre de quien recibio" id="recibio" required>
        <input type="text" id="recibio" value={nombreQuienRecibio} onChange={e => setNombreQuienRecibio(e.target.value)} placeholder="Ej. Lic. Juan Garcia" style={inputBase} required />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="Fecha de entrega al destinatario" id="fecha-ent">
          <input type="date" id="fecha-ent" value={fechaEntregaDestinatario} onChange={e => setFechaEntregaDestinatario(e.target.value)} style={inputBase} />
        </Field>
        <Field label="URL de firma digitalizada" id="firma">
          <input type="text" id="firma" value={firmaDigitalizadaUrl} onChange={e => setFirmaDigitalizadaUrl(e.target.value)} placeholder="https://..." style={inputBase} />
        </Field>
      </div>
      <Field label="Observaciones" id="obs">
        <textarea id="obs" value={observaciones} onChange={e => setObservaciones(e.target.value)} rows={3} placeholder="Notas sobre la recepcion..." style={{ ...inputBase, resize: 'none' }} />
      </Field>
      <div className="flex justify-end">
        <button type="submit" className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
          style={{ backgroundColor: 'var(--color-primary-container)', boxShadow: '0 2px 8px rgba(10,58,107,0.3)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>task_alt</span>
          Registrar Acuse
        </button>
      </div>
    </form>
  )

  // Vista: Entregar al área (HU13)
  const entregarContent = (
    <div className="rounded-xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div className="px-6 py-5 flex items-center justify-between"
        style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
        <div>
          <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '20px', fontWeight: 600, color: 'var(--color-primary)' }}>Acuses por entregar al área</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Acuses recibidos pendientes de entrega → CICLO_CERRADO</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
          {pendientes.length} pendiente{pendientes.length === 1 ? '' : 's'}
        </span>
      </div>
      {pendientes.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.35 }}>assignment_turned_in</span>
          <p className="text-sm text-center">No hay acuses pendientes de entregar al área.</p>
        </div>
      ) : (
        <div className="divide-y" style={{ borderColor: 'var(--color-outline-variant)' }}>
          {pendientes.map((p) => (
            <div key={p.acuseId} className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ fontSize: '22px', color: 'var(--color-secondary)' }}>mark_email_read</span>
                <div className="flex flex-col">
                  <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)' }}>{p.numeroControl}</span>
                  <span className="text-sm" style={{ color: 'var(--color-on-surface)' }}>{p.destinatarioNombre}</span>
                  <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                    {p.areaRemitenteNombre} · recibido {p.fechaRecepcionAcuse ? new Date(p.fechaRecepcionAcuse).toLocaleDateString('es-MX') : '—'}
                  </span>
                </div>
              </div>
              <button onClick={() => setEntregaTarget(p)}
                className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shrink-0"
                style={{ backgroundColor: 'rgba(22,163,74,0.12)', color: '#15803d' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>how_to_reg</span>
                Entregar al área
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>Acuse de Recibo</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Recepción del acuse y entrega al área (cierre de ciclo).</p>
        </div>
        <div className="flex gap-2">
          {[
            { key: 'recibir', label: 'Recibir acuse', icon: 'task_alt' },
            { key: 'entregar', label: 'Entregar al área', icon: 'how_to_reg' },
          ].map(v => (
            <button key={v.key} onClick={() => { setActiveView(v.key); setError('') }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                backgroundColor: activeView === v.key ? 'var(--color-primary)' : 'var(--color-surface-container-high)',
                color: activeView === v.key ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                boxShadow: activeView === v.key ? '0 2px 8px rgba(0,36,73,0.25)' : 'none',
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: activeView === v.key ? '"FILL" 1' : '"FILL" 0' }}>{v.icon}</span>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
          <p>{error}</p>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
          <span className="text-sm">Cargando...</span>
        </div>
      ) : activeView === 'recibir' ? recibirContent : entregarContent}

      {/* HU13 — confirmar entrega al área */}
      <ConfirmDialog
        open={!!entregaTarget}
        title="Entregar acuse al área"
        icon="how_to_reg"
        message={entregaTarget ? (
          <div className="flex flex-col gap-3">
            <p>¿Confirmas la entrega del acuse <strong>{entregaTarget.numeroControl}</strong> al área <strong>{entregaTarget.areaRemitenteNombre}</strong>? El documento quedará en <strong>CICLO_CERRADO</strong>.</p>
            <textarea value={entregaObs} onChange={e => setEntregaObs(e.target.value)} rows={2}
              placeholder="Observaciones (opcional)..."
              style={{ ...inputBase, resize: 'none' }} />
          </div>
        ) : ''}
        confirmText="Confirmar entrega"
        loading={entregaLoading}
        onConfirm={handleEntregar}
        onCancel={() => { if (!entregaLoading) { setEntregaTarget(null); setEntregaObs('') } }}
      />

      {successData && (
        <SuccessModal
          folio={successData.numeroControl || 'S/D'}
          folioLabel={successData._tipo === 'entrega' ? 'Acuse entregado al área' : 'Acuse registrado para'}
          rows={[
            { label: 'Estado', value: successData.estado || (successData._tipo === 'entrega' ? 'CICLO_CERRADO' : 'ACUSE_RECIBIDO') },
            ...(successData.nombreQuienRecibio ? [{ label: 'Recibido por', value: successData.nombreQuienRecibio }] : []),
          ]}
          onClose={() => setSuccessData(null)}
        />
      )}
    </div>
  )
}
