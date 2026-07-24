import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'
import { inputBase } from '../../../shared/utils/styles'
import Field from '../../../shared/components/ui/Field'
import SuccessModal from '../../../shared/components/ui/SuccessModal'

const MOTIVOS = [
  { value: 'DESTINATARIO_AUSENTE', label: 'Destinatario ausente' },
  { value: 'DIRECCION_INCORRECTA', label: 'Direccion incorrecta' },
  { value: 'RECHAZADO', label: 'Rechazado' },
  { value: 'NO_LOCALIZADO', label: 'No localizado' },
  { value: 'OTRO', label: 'Otro' },
]

/** HU13 - Devolucion / No entrega: registrar que una salida no pudo ser entregada. */
export default function DevolucionPage() {
  const [salidas, setSalidas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successData, setSuccessData] = useState(null)

  const [correspondenciaSalidaId, setCorrespondenciaSalidaId] = useState('')
  const [motivo, setMotivo] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [observaciones, setObservaciones] = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const { data } = await apiClient.get('/correspondencia/salida/bandeja')
      setSalidas((data || []).filter(s => s.estado === 'EN_RUTA' || s.estado === 'ENTREGADO'))
    } catch (err) {
      const status = err?.response?.status
      if (!err?.response) setError('No se pudo conectar con el backend (localhost:8080).')
      else if (status === 401) setError('Tu sesion expiro. Cierra sesion y vuelve a ingresar.')
      else if (status === 403) setError('Tu rol no tiene permiso para acceder a este modulo.')
      else setError(err?.response?.data?.message || `Error del servidor (HTTP ${status}).`)
    }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const { data } = await apiClient.post('/correspondencia/devolucion', {
        correspondenciaSalidaId: parseInt(correspondenciaSalidaId, 10),
        motivo, descripcion, observaciones,
      })
      setSuccessData(data)
      setCorrespondenciaSalidaId(''); setMotivo(''); setDescripcion(''); setObservaciones('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la devolucion.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>Devolucion / No Entrega</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Registrar correspondencia que no pudo ser entregada al destinatario.</p>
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
          <span className="text-sm">Cargando correspondencia despachada...</span>
        </div>
      ) : (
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
          <Field label="Motivo de no entrega" id="motivo" required>
            <select id="motivo" value={motivo} onChange={e => setMotivo(e.target.value)} style={inputBase} required>
              <option value="">-- Seleccionar motivo --</option>
              {MOTIVOS.map(m => (<option key={m.value} value={m.value}>{m.label}</option>))}
            </select>
          </Field>
          <Field label="Descripcion" id="desc">
            <textarea id="desc" value={descripcion} onChange={e => setDescripcion(e.target.value)} rows={2} placeholder="Detalle de la incidencia..." style={{ ...inputBase, resize: 'none' }} />
          </Field>
          <Field label="Observaciones" id="obs">
            <textarea id="obs" value={observaciones} onChange={e => setObservaciones(e.target.value)} rows={2} placeholder="Notas adicionales..." style={{ ...inputBase, resize: 'none' }} />
          </Field>
          <div className="flex justify-end">
            <button type="submit" className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: '#b91c1c', boxShadow: '0 2px 8px rgba(185,28,28,0.3)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>undo</span>
              Registrar Devolucion
            </button>
          </div>
        </form>
      )}

      {successData && (
        <SuccessModal
          folio={successData.numeroControl || 'S/D'}
          folioLabel="Devolucion registrada para"
          rows={[
            { label: 'Motivo', value: successData.motivo },
            { label: 'Estado', value: 'NO_ENTREGADO' },
          ]}
          onClose={() => setSuccessData(null)}
        />
      )}
    </div>
  )
}
