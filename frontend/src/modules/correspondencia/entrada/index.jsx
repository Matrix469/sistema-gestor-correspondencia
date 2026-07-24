import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'

// ── Helpers de estilo ─────────────────────────────────────────────────────────
const inputBase = {
  width: '100%',
  padding: '8px 12px',
  fontSize: '14px',
  lineHeight: '20px',
  borderRadius: '6px',
  border: '1px solid var(--color-outline-variant)',
  backgroundColor: 'var(--color-surface-container-lowest)',
  color: 'var(--color-on-surface)',
  outline: 'none',
  transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
}

function Field({ label, id, required, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: 'var(--color-on-surface-variant)' }}>
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
    </div>
  )
}

/** Switch (toggle) accesible y profesional, con color de acento configurable. */
function Switch({ checked, onChange, accent = 'var(--color-primary)' }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="relative inline-flex shrink-0 items-center cursor-pointer rounded-full transition-colors duration-200"
      style={{
        width: 42, height: 24,
        backgroundColor: checked ? accent : 'var(--color-surface-container-highest)',
        border: `1px solid ${checked ? accent : 'var(--color-outline-variant)'}`,
      }}>
      <span className="rounded-full bg-white"
        style={{
          width: 18, height: 18, margin: 2,
          transform: checked ? 'translateX(18px)' : 'translateX(0)',
          transition: 'transform 0.2s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
        }} />
    </button>
  )
}

/** Badge semilla por estado de la BD (entrada). */
const ESTADOS = {
  REGISTRADA:  { label: 'Registrada',  bg: 'rgba(18,95,170,0.12)',  color: '#125faa', dot: '#125faa' },
  NOTIFICADA:  { label: 'Notificada',  bg: 'rgba(10,58,107,0.12)',  color: '#0a3a6b', dot: '#0a3a6b' },
  RECOGIDA:    { label: 'Recogida',    bg: 'rgba(22,163,74,0.14)',  color: '#15803d', dot: '#16a34a' },
  EN_TRAMITE:  { label: 'En trámite',  bg: 'rgba(202,138,4,0.16)',  color: '#a16207', dot: '#ca8a04' },
  CERRADA:     { label: 'Cerrada',     bg: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)', dot: 'var(--color-outline)' },
}

function Pill({ icon, label, bg, color, solid = false }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
      style={{ backgroundColor: bg, color, fontSize: '11px', fontWeight: 700, letterSpacing: '0.03em', whiteSpace: 'nowrap' }}>
      {icon && <span className="material-symbols-outlined" style={{ fontSize: '12px', fontVariationSettings: solid ? '"FILL" 1' : '"FILL" 0' }}>{icon}</span>}
      {label}
    </span>
  )
}

/** Estado del documento + indicadores de urgente/confidencial. */
function StatusBadge({ estado, urgente, confidencial }) {
  const e = ESTADOS[estado] || { label: estado || '—', bg: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)', dot: 'var(--color-outline)' }
  return (
    <div className="inline-flex flex-wrap items-center gap-1">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full"
        style={{ backgroundColor: e.bg, color: e.color, fontSize: '11px', fontWeight: 600, letterSpacing: '0.03em' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: e.dot }} />
        {e.label}
      </span>
      {urgente && <Pill icon="bolt" label="Urgente" bg="rgba(217,119,6,0.14)" color="#92400e" solid />}
      {confidencial && <Pill icon="lock" label="Confidencial" bg="rgba(62,27,0,0.14)" color="#3e1b00" solid />}
    </div>
  )
}

/** Modal de éxito (acuse) tras registrar. */
function SuccessModal({ data, onClose }) {
  const fila = (label, value, mono = false) => (
    <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--color-surface-container-high)' }}>
      <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)', fontFamily: mono ? '"IBM Plex Mono", monospace' : 'inherit' }}>{value || '—'}</span>
    </div>
  )
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(47,48,52,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md mx-4 rounded-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
        {/* Header */}
        <div className="px-6 py-6 text-center" style={{ background: 'linear-gradient(135deg, #16a34a, #27AE60)' }}>
          <span className="material-symbols-outlined text-white" style={{ fontSize: '48px', fontVariationSettings: '"FILL" 1' }}>
            check_circle
          </span>
          <h3 className="text-lg font-bold text-white mt-2">Registro exitoso</h3>
          <p className="text-sm text-white/80 mt-1">Documento registrado en el sistema</p>
        </div>
        {/* Cuerpo */}
        <div className="px-6 py-6 flex flex-col gap-4">
          {/* Folio destacado */}
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>Folio asignado</p>
            <div className="inline-block px-6 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--color-primary-fixed)', border: '2px dashed var(--color-secondary)' }}>
              <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '22px', fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.05em' }}>
                {data.folio}
              </span>
            </div>
          </div>
          {/* Detalle */}
          <div className="px-1">
            {fila('Tipo', data.tipoDocumento)}
            {fila('Remitente', data.remitenteNombre)}
            {fila('Área destinataria', data.areaDestinatariaNombre)}
          </div>
          <p className="text-xs text-center" style={{ color: 'var(--color-on-surface-variant)' }}>
            Guarda este folio para dar seguimiento al documento.
          </p>
          <div className="flex gap-3 w-full mt-1">
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}
              onClick={onClose}>
              Cerrar
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: 'var(--color-primary-container)' }}
              onClick={() => { window.print(); onClose() }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>print</span>
              Imprimir acuse
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/** HU08 + HU11 — Correspondencia de Entrada: Bandeja Ledger + Formulario Ventanilla */
export default function EntradaPage() {
  const [activeView, setActiveView] = useState('bandeja')
  const [bandejaItems, setBandejaItems] = useState([])
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successData, setSuccessData] = useState(null)

  // Form fields
  const [tipoDocumento, setTipoDocumento] = useState('OFICIO')
  const [remitenteNombre, setRemitenteNombre] = useState('')
  const [remitenteInstitucion, setRemitenteInstitucion] = useState('')
  const [remitenteCargo, setRemitenteCargo] = useState('')
  const [remitenteDomicilio, setRemitenteDomicilio] = useState('')
  const [remitenteTelefono, setRemitenteTelefono] = useState('')
  const [remitenteEmail, setRemitenteEmail] = useState('')
  const [areaDestinatariaId, setAreaDestinatariaId] = useState('')
  const [asunto, setAsunto] = useState('')
  const [numeroFojas, setNumeroFojas] = useState(1)
  const [anexosDescripcion, setAnexosDescripcion] = useState('')
  const [anexosSoporte, setAnexosSoporte] = useState('FISICO')
  const [confidencial, setConfidencial] = useState(false)
  const [urgente, setUrgente] = useState(false)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    // allSettled: carga cada recurso de forma independiente para que el select de
    // áreas no se quede vacío si solo falla la bandeja (y viceversa), y para poder
    // mostrar un mensaje de error específico según el código HTTP real.
    const [bandejaRes, areasRes] = await Promise.allSettled([
      apiClient.get('/correspondencia/entrada/bandeja'),
      apiClient.get('/catalogo/areas'),
    ])
    if (bandejaRes.status === 'fulfilled') setBandejaItems(bandejaRes.value.data || [])
    if (areasRes.status === 'fulfilled') setAreas(areasRes.value.data || [])

    const fallida = bandejaRes.status === 'rejected' ? bandejaRes.reason
      : areasRes.status === 'rejected' ? areasRes.reason : null
    if (fallida) {
      const status = fallida?.response?.status
      if (!fallida?.response) {
        setError('No se pudo conectar con el backend (localhost:8080). Verifica que el servidor Spring Boot esté corriendo.')
      } else if (status === 401) {
        setError('Tu sesión expiró. Cierra sesión y vuelve a ingresar.')
      } else if (status === 403) {
        setError('Tu rol no tiene permiso para acceder a este módulo.')
      } else {
        setError(fallida?.response?.data?.message || `Error del servidor (HTTP ${status}). Revisa la consola del backend.`)
      }
    }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const resetForm = () => {
    setRemitenteNombre(''); setRemitenteInstitucion(''); setRemitenteCargo('')
    setRemitenteDomicilio(''); setRemitenteTelefono(''); setRemitenteEmail('')
    setAreaDestinatariaId(''); setAsunto(''); setNumeroFojas(1)
    setAnexosDescripcion(''); setConfidencial(false); setUrgente(false)
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        tipoDocumento, remitenteNombre, remitenteInstitucion, remitenteCargo,
        remitenteDomicilio, remitenteTelefono, remitenteEmail,
        areaDestinatariaId: parseInt(areaDestinatariaId, 10),
        asunto, numeroFojas: parseInt(numeroFojas, 10),
        anexosDescripcion, anexosSoporte, confidencial, urgente,
      }
      const { data } = await apiClient.post('/correspondencia/entrada', payload)
      setSuccessData({
        folio: data.folio,
        tipoDocumento: data.tipoDocumento,
        remitenteNombre: data.remitenteNombre,
        areaDestinatariaNombre: data.areaDestinatariaNombre,
      })
      resetForm()
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la correspondencia de entrada.')
    }
  }

  // ── Vista: Bandeja Ledger ────────────────────────────────────────────────────
  const bandejaContent = (
    <div className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: 'var(--color-surface-container-lowest)',
        border: '1px solid var(--color-outline-variant)',
        boxShadow: '0 1px 6px rgba(0,0,0,0.06)'
      }}>

      {/* Encabezado estilo Ledger */}
      <div className="px-6 py-5 flex items-center justify-between"
        style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
        <div>
          <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '20px', fontWeight: 600, color: 'var(--color-primary)', letterSpacing: '-0.01em' }}>
            Libro de Registro Institucional
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Correspondencia de Entrada — {new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
            {bandejaItems.length} registros
          </span>
          <button onClick={fetchData}
            className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{ color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>refresh</span>
          </button>
        </div>
      </div>

      {/* Filtros rápidos */}
      <div className="px-6 py-3 flex flex-col sm:flex-row gap-3"
        style={{ borderBottom: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-lowest)' }}>
        <div className="relative flex-1">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ fontSize: '16px', color: 'var(--color-outline)' }}>search</span>
          <input type="text" placeholder="Buscar por folio o remitente..."
            className="w-full text-sm pl-9 pr-3 py-1.5 rounded-full"
            style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface)', outline: 'none' }} />
        </div>
        <select className="text-sm px-3 py-1.5 rounded-lg"
          style={{ border: '1px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface)', outline: 'none' }}>
          <option value="">Todos los estados</option>
          <option value="REGISTRADA">Registrada</option>
          <option value="NOTIFICADA">Notificada</option>
          <option value="RECOGIDA">Recogida</option>
          <option value="EN_TRAMITE">En trámite</option>
          <option value="CERRADA">Cerrada</option>
        </select>
      </div>

      {/* Tabla de contenido */}
      {bandejaItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3"
          style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.35 }}>inbox</span>
          <p className="text-sm text-center">No hay documentos pendientes en la bandeja.</p>
        </div>
      ) : (
        <>
          {/* Desktop */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
                  {['Folio', 'Remitente', 'Asunto', 'Área Destino', 'Estado', 'Fecha Recibido', 'Acción'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bandejaItems.map((item) => (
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
                      <StatusBadge estado={item.estado} urgente={item.urgente} confidencial={item.confidencial} />
                    </td>
                    <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--color-on-surface-variant)', fontFamily: '"IBM Plex Mono", monospace' }}>
                      {item.fechaRecepcion ? new Date(item.fechaRecepcion).toLocaleDateString('es-MX') : '—'}
                    </td>
                    <td className="px-5 py-3.5">
                      <button
                        className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                        style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: '14px', fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                        Confirmar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Móvil: Cards */}
          <div className="md:hidden p-4 flex flex-col gap-3">
            {bandejaItems.map((item) => (
              <div key={item.id} className="p-4 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                <div className="flex justify-between items-start mb-2">
                  <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {item.folio}
                  </span>
                  <StatusBadge estado={item.estado} urgente={item.urgente} confidencial={item.confidencial} />
                </div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{item.remitenteNombre}</p>
                {item.remitenteInstitucion && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>{item.remitenteInstitucion}</p>
                )}
                <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--color-on-surface)' }}>{item.asunto}</p>
                <div className="flex justify-between items-center mt-3 pt-2" style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>
                    {item.areaDestinatariaNombre}
                  </span>
                  <button className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
                    style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '12px', fontVariationSettings: '"FILL" 1' }}>check_circle</span>
                    Confirmar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )

  // ── Vista: Formulario Ventanilla (Bento Grid) ────────────────────────────────
  const registrarContent = (
    <form onSubmit={handleRegister}>

      {/* Banner Urgente */}
      {urgente && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4 text-sm font-semibold"
          style={{ backgroundColor: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '20px', fontVariationSettings: '"FILL" 1', color: '#d97706' }}>bolt</span>
          Este documento está marcado como urgente. Se aplicará seguimiento prioritario.
        </div>
      )}

      {/* Banner Confidencial */}
      {confidencial && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4 text-sm font-semibold"
          style={{ backgroundColor: '#fef2f2', border: '1px solid #fca5a5', color: '#7f1d1d' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '20px', fontVariationSettings: '"FILL" 1', color: '#dc2626' }}>lock</span>
          Documento confidencial. El acceso estará restringido al área destinataria.
        </div>
      )}

      {/* Bento Grid: 12 columnas → 5 + 7 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">

        {/* ── Columna izquierda (span 5) ── */}
        <div className="lg:col-span-5 flex flex-col gap-5">

          {/* Tarjeta: Datos del Remitente */}
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)', fontVariationSettings: '"FILL" 1' }}>person</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Datos del Remitente
              </h4>
            </div>
            <Field label="Nombre completo" id="rem-nombre" required>
              <input type="text" id="rem-nombre" value={remitenteNombre}
                onChange={e => setRemitenteNombre(e.target.value)}
                placeholder="Ej. Lic. Juan García López" style={inputBase} required />
            </Field>
            <Field label="Institución / Organización" id="rem-inst">
              <input type="text" id="rem-inst" value={remitenteInstitucion}
                onChange={e => setRemitenteInstitucion(e.target.value)}
                placeholder="Ej. Secretaría de Gobernación" style={inputBase} />
            </Field>
            <Field label="Cargo" id="rem-cargo">
              <input type="text" id="rem-cargo" value={remitenteCargo}
                onChange={e => setRemitenteCargo(e.target.value)}
                placeholder="Ej. Director General" style={inputBase} />
            </Field>
            <Field label="Domicilio" id="rem-dom">
              <input type="text" id="rem-dom" value={remitenteDomicilio}
                onChange={e => setRemitenteDomicilio(e.target.value)}
                placeholder="Calle, número, colonia, ciudad" style={inputBase} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Teléfono" id="rem-tel">
                <input type="tel" id="rem-tel" value={remitenteTelefono}
                  onChange={e => setRemitenteTelefono(e.target.value)}
                  placeholder="55-1234-5678" style={inputBase} />
              </Field>
              <Field label="Email" id="rem-email">
                <input type="email" id="rem-email" value={remitenteEmail}
                  onChange={e => setRemitenteEmail(e.target.value)}
                  placeholder="email@ejemplo.mx" style={inputBase} />
              </Field>
            </div>
          </div>

          {/* Tarjeta: Anexos */}
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)', fontVariationSettings: '"FILL" 1' }}>attach_file</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Anexos
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Número de fojas" id="fojas" required>
                <input type="number" id="fojas" value={numeroFojas} min={1}
                  onChange={e => setNumeroFojas(e.target.value)}
                  style={inputBase} required />
              </Field>
              <Field label="Soporte" id="soporte">
                <select id="soporte" value={anexosSoporte}
                  onChange={e => setAnexosSoporte(e.target.value)}
                  style={inputBase}>
                  <option value="FISICO">Físico</option>
                  <option value="DIGITAL">Digital</option>
                  <option value="AMBOS">Ambos</option>
                </select>
              </Field>
            </div>
            <Field label="Descripción de anexos" id="anexos-desc">
              <textarea id="anexos-desc" value={anexosDescripcion}
                onChange={e => setAnexosDescripcion(e.target.value)}
                placeholder="Ej. 3 fotografías, 2 facturas, planos..." rows={2}
                style={{ ...inputBase, resize: 'none' }} />
            </Field>
          </div>
        </div>

        {/* ── Columna derecha (span 7) ── */}
        <div className="lg:col-span-7 flex flex-col gap-5">

          {/* Tarjeta: Datos del Documento */}
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)', fontVariationSettings: '"FILL" 1' }}>description</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Datos del Documento
              </h4>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tipo de documento" id="tipo-doc" required>
                <select id="tipo-doc" value={tipoDocumento}
                  onChange={e => setTipoDocumento(e.target.value)}
                  style={inputBase} required>
                  {['OFICIO', 'MEMORANDUM', 'CIRCULAR', 'DECRETO', 'TELEGRAMA', 'OTRO'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Área destinataria" id="area-dest" required>
                <select id="area-dest" value={areaDestinatariaId}
                  onChange={e => setAreaDestinatariaId(e.target.value)}
                  style={inputBase} required>
                  <option value="">-- Seleccionar área --</option>
                  {areas.map(a => (
                    <option key={a.id} value={a.id}>{a.nombre}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Asunto" id="asunto" required>
              <textarea id="asunto" value={asunto}
                onChange={e => setAsunto(e.target.value)}
                placeholder="Describe el asunto principal del documento de manera clara y concisa..."
                rows={4} style={{ ...inputBase, resize: 'none' }} required />
            </Field>
          </div>

          {/* Tarjeta: Indicadores Especiales */}
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)', fontVariationSettings: '"FILL" 1' }}>flag</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Indicadores Especiales
              </h4>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Toggle Urgente */}
              <div className="flex items-center justify-between flex-1 p-4 rounded-xl transition-colors duration-200"
                style={{
                  backgroundColor: urgente ? '#fffbeb' : 'var(--color-surface-container-low)',
                  border: `1px solid ${urgente ? '#fcd34d' : 'var(--color-outline-variant)'}`,
                }}>
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center rounded-full"
                    style={{ width: 36, height: 36, backgroundColor: urgente ? 'rgba(217,119,6,0.15)' : 'var(--color-surface-container-high)', transition: 'background-color 0.2s' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px', color: urgente ? '#d97706' : 'var(--color-on-surface-variant)', fontVariationSettings: urgente ? '"FILL" 1' : '"FILL" 0' }}>bolt</span>
                  </span>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: urgente ? '#92400e' : 'var(--color-on-surface)' }}>Urgente</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Atención prioritaria en 24 h</p>
                  </div>
                </div>
                <Switch checked={urgente} onChange={setUrgente} accent="#d97706" />
              </div>

              {/* Toggle Confidencial */}
              <div className="flex items-center justify-between flex-1 p-4 rounded-xl transition-colors duration-200"
                style={{
                  backgroundColor: confidencial ? '#fef2f2' : 'var(--color-surface-container-low)',
                  border: `1px solid ${confidencial ? '#fca5a5' : 'var(--color-outline-variant)'}`,
                }}>
                <div className="flex items-center gap-3">
                  <span className="flex items-center justify-center rounded-full"
                    style={{ width: 36, height: 36, backgroundColor: confidencial ? 'rgba(220,38,38,0.13)' : 'var(--color-surface-container-high)', transition: 'background-color 0.2s' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '20px', color: confidencial ? '#dc2626' : 'var(--color-on-surface-variant)', fontVariationSettings: confidencial ? '"FILL" 1' : '"FILL" 0' }}>lock</span>
                  </span>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: confidencial ? '#7f1d1d' : 'var(--color-on-surface)' }}>Confidencial</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Acceso restringido al área</p>
                  </div>
                </div>
                <Switch checked={confidencial} onChange={setConfidencial} accent="#dc2626" />
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { resetForm(); setError('') }}
              className="px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
              style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}>
              Limpiar
            </button>
            <button type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: 'var(--color-primary-container)', boxShadow: '0 2px 8px rgba(10,58,107,0.3)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: '"FILL" 1' }}>send</span>
              Registrar Entrada
            </button>
          </div>
        </div>
      </div>
    </form>
  )

  return (
    <div className="flex flex-col gap-6">

      {/* ── Encabezado con toggle de vistas ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
            Correspondencia de Entrada
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Recepción, registro y distribución de documentación externa.
          </p>
        </div>
        <div className="flex gap-2">
          {[
            { key: 'bandeja', label: 'Bandeja', icon: 'inbox' },
            { key: 'registrar', label: 'Nueva Entrada', icon: 'app_registration' }
          ].map(v => (
            <button key={v.key}
              onClick={() => { setActiveView(v.key); setError('') }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                backgroundColor: activeView === v.key ? 'var(--color-primary)' : 'var(--color-surface-container-high)',
                color: activeView === v.key ? 'var(--color-on-primary)' : 'var(--color-on-surface)',
                boxShadow: activeView === v.key ? '0 2px 8px rgba(0,36,73,0.25)' : 'none'
              }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px', fontVariationSettings: activeView === v.key ? '"FILL" 1' : '"FILL" 0' }}>
                {v.icon}
              </span>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
          <p>{error}</p>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
          <span className="text-sm">Cargando información...</span>
        </div>
      ) : activeView === 'bandeja' ? (
        bandejaContent
      ) : (
        registrarContent
      )}

      {/* Modal de éxito */}
      {successData && (
        <SuccessModal data={successData} onClose={() => { setSuccessData(null); setActiveView('bandeja') }} />
      )}
    </div>
  )
}
