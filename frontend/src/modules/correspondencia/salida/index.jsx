import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'
import { inputBase } from '../../../shared/utils/styles'
import Field from '../../../shared/components/ui/Field'
import Switch from '../../../shared/components/ui/Switch'
import StatusBadge from '../../../shared/components/ui/StatusBadge'
import SuccessModal from '../../../shared/components/ui/SuccessModal'
import { useAuth } from '../../../shared/hooks/useAuth'

// Estados de correspondencia_salida (CHECK de la BD).
const ESTADOS_SALIDA = {
  PENDIENTE:      { label: 'Pendiente',      bg: 'rgba(18,95,170,0.12)',  color: '#125faa', dot: '#125faa' },
  EN_RUTA:        { label: 'En ruta',        bg: 'rgba(202,138,4,0.16)',  color: '#a16207', dot: '#ca8a04' },
  ENTREGADO:      { label: 'Entregado',      bg: 'rgba(22,163,74,0.14)',  color: '#15803d', dot: '#16a34a' },
  ACUSE_RECIBIDO: { label: 'Acuse recibido', bg: 'rgba(13,148,136,0.14)', color: '#0f766e', dot: '#0d9488' },
  CICLO_CERRADO:  { label: 'Ciclo cerrado',  bg: 'var(--color-surface-container-high)', color: 'var(--color-on-surface-variant)', dot: 'var(--color-outline)' },
  NO_ENTREGADO:   { label: 'No entregado',   bg: 'rgba(185,28,28,0.14)',  color: '#b91c1c', dot: '#dc2626' },
}

function indicadoresSalida(item) {
  const out = []
  if (item.urgente) out.push({ icon: 'bolt', label: 'Urgente', bg: 'rgba(217,119,6,0.14)', color: '#92400e' })
  return out
}

/** HU09 - Correspondencia de Salida: Bandeja + Formulario de registro. */
export default function SalidaPage() {
  const [activeView, setActiveView] = useState('bandeja')
  const [bandejaItems, setBandejaItems] = useState([])
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successData, setSuccessData] = useState(null)

  const [tipoDocumento, setTipoDocumento] = useState('OFICIO')
  const [areaRemitenteId, setAreaRemitenteId] = useState('')
  const [destinatarioNombre, setDestinatarioNombre] = useState('')
  const [destinatarioCargo, setDestinatarioCargo] = useState('')
  const [destinatarioInstitucion, setDestinatarioInstitucion] = useState('')
  const [destinatarioDomicilioCompleto, setDestinatarioDomicilioCompleto] = useState('')
  const [destinatarioTelefono, setDestinatarioTelefono] = useState('')
  const [destinatarioEmail, setDestinatarioEmail] = useState('')
  const [numeroOficio, setNumeroOficio] = useState('')
  const [asunto, setAsunto] = useState('')
  const [numeroFojas, setNumeroFojas] = useState(1)
  const [anexosDescripcion, setAnexosDescripcion] = useState('')
  const [paqueteSeparado, setPaqueteSeparado] = useState(false)
  const [urgente, setUrgente] = useState(false)
  const [urgenteJustificacion, setUrgenteJustificacion] = useState('')
  const [fechaEnvioProgramado, setFechaEnvioProgramado] = useState('')
  const { hasRole } = useAuth()
  const [despacho, setDespacho] = useState(null)
  const [despachoTipo, setDespachoTipo] = useState('MENSAJERO')
  const [mensajeroNombre, setMensajeroNombre] = useState('')
  const [empresa, setEmpresa] = useState('')
  const [numeroGuia, setNumeroGuia] = useState('')
  const [viaPaq, setViaPaq] = useState('PAQUETERIA_PRIVADA')
  const [despachoError, setDespachoError] = useState('')
  const [rutaSugerida, setRutaSugerida] = useState(null)

  const fetchData = async () => {
    setLoading(true)
    setError('')
    const [bandejaRes, areasRes] = await Promise.allSettled([
      apiClient.get('/correspondencia/salida/bandeja'),
      apiClient.get('/catalogo/areas'),
    ])
    if (bandejaRes.status === 'fulfilled') setBandejaItems(bandejaRes.value.data || [])
    if (areasRes.status === 'fulfilled') setAreas(areasRes.value.data || [])
    const fallida = bandejaRes.status === 'rejected' ? bandejaRes.reason
      : areasRes.status === 'rejected' ? areasRes.reason : null
    if (fallida) {
      const status = fallida?.response?.status
      if (!fallida?.response) setError('No se pudo conectar con el backend (localhost:8080). Verifica que el servidor Spring Boot este corriendo.')
      else if (status === 401) setError('Tu sesion expiro. Cierra sesion y vuelve a ingresar.')
      else if (status === 403) setError('Tu rol no tiene permiso para acceder a este modulo.')
      else setError(fallida?.response?.data?.message || `Error del servidor (HTTP ${status}).`)
    }

    // HU10 — Ruta sugerida del día (solo Supervisor R3).
    if (hasRole('R3')) {
      apiClient.get('/correspondencia/salida/rutas/sugerencia')
        .then(({ data }) => setRutaSugerida(data))
        .catch(() => {})
    }
    setLoading(false)
  }

  useEffect(() => { fetchData() }, [])

  const resetForm = () => {
    setDestinatarioNombre(''); setDestinatarioCargo(''); setDestinatarioInstitucion('')
    setDestinatarioDomicilioCompleto(''); setDestinatarioTelefono(''); setDestinatarioEmail('')
    setNumeroOficio(''); setAreaRemitenteId(''); setAsunto(''); setNumeroFojas(1)
    setAnexosDescripcion(''); setPaqueteSeparado(false); setUrgente(false)
    setUrgenteJustificacion(''); setFechaEnvioProgramado('')
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        tipoDocumento,
        areaRemitenteId: parseInt(areaRemitenteId, 10),
        destinatarioNombre, destinatarioCargo, destinatarioInstitucion,
        destinatarioDomicilioCompleto, destinatarioTelefono, destinatarioEmail,
        numeroOficio, asunto, numeroFojas: parseInt(numeroFojas, 10),
        anexosDescripcion, paqueteSeparado, urgente, urgenteJustificacion,
        fechaEnvioProgramado: fechaEnvioProgramado || null,
      }
      const { data } = await apiClient.post('/correspondencia/salida', payload)
      setSuccessData({
        numeroControl: data.numeroControl,
        tipoDocumento: data.tipoDocumento,
        destinatarioNombre: data.destinatarioNombre,
        areaRemitenteNombre: data.areaRemitenteNombre,
      })
      resetForm()
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la correspondencia de salida.')
    }
  }

  const handleDespachar = async () => {
    setDespachoError('')
    try {
      if (despachoTipo === 'MENSAJERO') {
        await apiClient.post(`/correspondencia/salida/${despacho.salidaId}/ruta`, { mensajeroNombre })
      } else {
        await apiClient.post(`/correspondencia/salida/${despacho.salidaId}/paqueteria`, { empresa, numeroGuia, via: viaPaq })
      }
      setDespacho(null); setMensajeroNombre(''); setEmpresa(''); setNumeroGuia('')
      fetchData()
    } catch (err) {
      setDespachoError(err.response?.data?.message || 'Error al despachar.')
    }
  }

  // Vista: Bandeja
  const bandejaContent = (
    <div className="rounded-xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div className="px-6 py-5 flex items-center justify-between"
        style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
        <div>
          <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '20px', fontWeight: 600, color: 'var(--color-primary)', letterSpacing: '-0.01em' }}>
            Correspondencia de Salida
          </h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Documentos enviados al exterior - {new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold px-3 py-1 rounded-full"
            style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
            {bandejaItems.length} registros
          </span>
          <button onClick={fetchData} className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
            style={{ color: 'var(--color-on-surface-variant)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>refresh</span>
          </button>
        </div>
      </div>

      {bandejaItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.35 }}>outbox</span>
          <p className="text-sm text-center">No hay correspondencia de salida registrada.</p>
        </div>
      ) : (
        <>
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
                  {['No. Control', 'Destinatario', 'Asunto', 'Area Remitente', 'Estado', 'Fecha Registro', 'Accion'].map(h => (
                    <th key={h} className="px-5 py-3 text-xs font-semibold uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {bandejaItems.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid var(--color-outline-variant)' }}
                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-container-low)'}
                    onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}>
                    <td className="px-5 py-3.5">
                      <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 600, color: 'var(--color-primary)' }}>
                        {item.numeroControl}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-col">
                        <span className="font-medium text-sm" style={{ color: 'var(--color-on-surface)' }}>{item.destinatarioNombre}</span>
                        {item.destinatarioInstitucion && (
                          <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>{item.destinatarioInstitucion}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 max-w-xs">
                      <span className="text-sm line-clamp-2" style={{ color: 'var(--color-on-surface)' }}>{item.asunto}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>
                        {item.areaRemitenteNombre}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge estado={item.estado} estadosMap={ESTADOS_SALIDA} indicadores={indicadoresSalida(item)} />
                    </td>
                    <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--color-on-surface-variant)', fontFamily: '"IBM Plex Mono", monospace' }}>
                      {item.fechaRegistro ? new Date(item.fechaRegistro).toLocaleDateString('es-MX') : 'S/D'}
                    </td>
                    <td className="px-5 py-3.5">
                      {item.estado === 'PENDIENTE' && hasRole('R3') && (
                        <button onClick={() => setDespacho({ salidaId: item.id, numeroControl: item.numeroControl })}
                          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors"
                          style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>local_shipping</span>
                          Despachar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden p-4 flex flex-col gap-3">
            {bandejaItems.map((item) => (
              <div key={item.id} className="p-4 rounded-xl"
                style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                <div className="flex justify-between items-start mb-2">
                  <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '13px', fontWeight: 700, color: 'var(--color-primary)' }}>
                    {item.numeroControl}
                  </span>
                  <StatusBadge estado={item.estado} estadosMap={ESTADOS_SALIDA} indicadores={indicadoresSalida(item)} />
                </div>
                <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{item.destinatarioNombre}</p>
                <p className="text-xs mt-2 line-clamp-2" style={{ color: 'var(--color-on-surface)' }}>{item.asunto}</p>
                <div className="flex justify-between items-center mt-3 pt-2" style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
                  <span className="text-xs font-medium px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>
                    {item.areaRemitenteNombre}
                  </span>
                  {item.estado === 'PENDIENTE' && hasRole('R3') && (
                    <button onClick={() => setDespacho({ salidaId: item.id, numeroControl: item.numeroControl })}
                      className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg"
                      style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                      <span className="material-symbols-outlined" style={{ fontSize: '12px' }}>local_shipping</span>
                      Despachar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )

  // Vista: Formulario de registro
  const registrarContent = (
    <form onSubmit={handleRegister}>
      {urgente && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg mb-4 text-sm font-semibold"
          style={{ backgroundColor: '#fffbeb', border: '1px solid #fcd34d', color: '#92400e' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '20px', color: '#d97706' }}>bolt</span>
          Documento marcado como urgente. Se aplicara seguimiento prioritario.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)' }}>forward_to_inbox</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Datos del Destinatario</h4>
            </div>
            <Field label="Nombre completo" id="dest-nombre" required>
              <input type="text" id="dest-nombre" value={destinatarioNombre} onChange={e => setDestinatarioNombre(e.target.value)} placeholder="Ej. Juan Garcia Lopez" style={inputBase} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Cargo" id="dest-cargo">
                <input type="text" id="dest-cargo" value={destinatarioCargo} onChange={e => setDestinatarioCargo(e.target.value)} placeholder="Director General" style={inputBase} />
              </Field>
              <Field label="Institucion" id="dest-inst">
                <input type="text" id="dest-inst" value={destinatarioInstitucion} onChange={e => setDestinatarioInstitucion(e.target.value)} placeholder="Secretaria" style={inputBase} />
              </Field>
            </div>
            <Field label="Domicilio completo" id="dest-dom" required>
              <textarea id="dest-dom" value={destinatarioDomicilioCompleto} onChange={e => setDestinatarioDomicilioCompleto(e.target.value)} placeholder="Calle, numero, colonia, ciudad, codigo postal" rows={2} style={{ ...inputBase, resize: 'none' }} required />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Telefono" id="dest-tel">
                <input type="tel" id="dest-tel" value={destinatarioTelefono} onChange={e => setDestinatarioTelefono(e.target.value)} placeholder="55-1234-5678" style={inputBase} />
              </Field>
              <Field label="Email" id="dest-email">
                <input type="email" id="dest-email" value={destinatarioEmail} onChange={e => setDestinatarioEmail(e.target.value)} placeholder="email@ejemplo.mx" style={inputBase} />
              </Field>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)' }}>description</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Datos del Documento</h4>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Tipo de documento" id="tipo-doc" required>
                <select id="tipo-doc" value={tipoDocumento} onChange={e => setTipoDocumento(e.target.value)} style={inputBase} required>
                  {['OFICIO', 'MEMORANDUM', 'CIRCULAR', 'DECRETO', 'TELEGRAMA', 'OTRO'].map(t => (<option key={t} value={t}>{t}</option>))}
                </select>
              </Field>
              <Field label="Area remitente" id="area-rem" required>
                <select id="area-rem" value={areaRemitenteId} onChange={e => setAreaRemitenteId(e.target.value)} style={inputBase} required>
                  <option value="">-- Seleccionar area --</option>
                  {areas.map(a => (<option key={a.id} value={a.id}>{a.nombre}</option>))}
                </select>
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Numero de oficio" id="num-oficio">
                <input type="text" id="num-oficio" value={numeroOficio} onChange={e => setNumeroOficio(e.target.value)} placeholder="OFICIO/2026/001" style={inputBase} />
              </Field>
              <Field label="Numero de fojas" id="fojas">
                <input type="number" id="fojas" value={numeroFojas} min={1} onChange={e => setNumeroFojas(e.target.value)} style={inputBase} />
              </Field>
            </div>
            <Field label="Asunto" id="asunto" required>
              <textarea id="asunto" value={asunto} onChange={e => setAsunto(e.target.value)} placeholder="Describe el asunto principal del documento..." rows={3} style={{ ...inputBase, resize: 'none' }} required />
            </Field>
            <Field label="Descripcion de anexos" id="anexos">
              <textarea id="anexos" value={anexosDescripcion} onChange={e => setAnexosDescripcion(e.target.value)} placeholder="Ej. 3 anexos, plano, factura..." rows={2} style={{ ...inputBase, resize: 'none' }} />
            </Field>
          </div>

          <div className="rounded-xl p-5 flex flex-col gap-4"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div className="flex items-center gap-2 pb-3" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px', color: 'var(--color-secondary)' }}>flag</span>
              <h4 className="text-sm font-bold" style={{ color: 'var(--color-secondary)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Indicadores</h4>
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl"
              style={{ backgroundColor: paqueteSeparado ? 'rgba(18,95,170,0.08)' : 'var(--color-surface-container-low)', border: '1px solid ' + (paqueteSeparado ? 'var(--color-primary)' : 'var(--color-outline-variant)') }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-on-surface-variant)' }}>inventory_2</span>
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>Paquete separado</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>El documento viaja en empaque independiente</p>
                </div>
              </div>
              <Switch checked={paqueteSeparado} onChange={setPaqueteSeparado} />
            </div>
            <div className="flex items-center justify-between p-4 rounded-xl"
              style={{ backgroundColor: urgente ? '#fffbeb' : 'var(--color-surface-container-low)', border: '1px solid ' + (urgente ? '#fcd34d' : 'var(--color-outline-variant)') }}>
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined" style={{ fontSize: '20px', color: urgente ? '#d97706' : 'var(--color-on-surface-variant)' }}>bolt</span>
                <div>
                  <p className="text-sm font-semibold" style={{ color: urgente ? '#92400e' : 'var(--color-on-surface)' }}>Urgente</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Atencion prioritaria</p>
                </div>
              </div>
              <Switch checked={urgente} onChange={setUrgente} accent="#d97706" />
            </div>
            {urgente && (
              <Field label="Justificacion de urgencia" id="urg-just">
                <textarea id="urg-just" value={urgenteJustificacion} onChange={e => setUrgenteJustificacion(e.target.value)} placeholder="Razon de la urgencia..." rows={2} style={{ ...inputBase, resize: 'none' }} />
              </Field>
            )}
            <Field label="Fecha de envio programado (opcional)" id="fecha-env">
              <input type="date" id="fecha-env" value={fechaEnvioProgramado} onChange={e => setFechaEnvioProgramado(e.target.value)} style={inputBase} />
            </Field>
          </div>

          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => { resetForm(); setError('') }}
              className="px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
              style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}>Limpiar</button>
            <button type="submit"
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: 'var(--color-primary-container)', boxShadow: '0 2px 8px rgba(10,58,107,0.3)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>send</span>
              Registrar Salida
            </button>
          </div>
        </div>
      </div>
    </form>
  )

  // Vista: Ruta sugerida (HU10, solo Supervisor R3)
  const rutaContent = (
    <div className="rounded-xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div className="px-6 py-5 flex items-center justify-between"
        style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
        <div>
          <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '20px', fontWeight: 600, color: 'var(--color-primary)' }}>Ruta sugerida del día</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Envíos pendientes agrupados por zona (CP) — orden por urgencia/cantidad
          </p>
        </div>
        {rutaSugerida && (
          <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
            {rutaSugerida.totalEnvios} envíos · {rutaSugerida.tiempoTotalMin} min
          </span>
        )}
      </div>
      {!rutaSugerida || rutaSugerida.totalEnvios === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '48px', opacity: 0.35 }}>route</span>
          <p className="text-sm text-center">No hay envíos pendientes para planificar rutas.</p>
        </div>
      ) : (
        <div className="p-5 flex flex-col gap-4">
          {rutaSugerida.zonas.map((z, idx) => (
            <div key={z.zona} className="rounded-lg p-4" style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center justify-center rounded-full text-xs font-bold"
                    style={{ width: 24, height: 24, backgroundColor: 'var(--color-primary)', color: 'var(--color-on-primary)' }}>{idx + 1}</span>
                  <span className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>{z.zona}</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <span className="font-semibold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-surface-container-high)', color: 'var(--color-secondary)' }}>{z.cantidad} envíos</span>
                  <span className="flex items-center gap-1" style={{ color: 'var(--color-on-surface-variant)' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>schedule</span>{z.tiempoEstimadoMin} min
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                {z.envios.map((e) => (
                  <div key={e.numeroControl} className="flex items-center gap-3 py-1.5">
                    <span className="material-symbols-outlined" style={{ fontSize: '16px', color: e.urgente ? '#d97706' : 'var(--color-outline)' }}>{e.urgente ? 'bolt' : 'mail'}</span>
                    <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '12px', fontWeight: 600, color: 'var(--color-primary)' }}>{e.numeroControl}</span>
                    <span className="text-sm" style={{ color: 'var(--color-on-surface)' }}>{e.destinatarioNombre}</span>
                    {e.urgente && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(217,119,6,0.14)', color: '#92400e' }}>URGENTE</span>}
                  </div>
                ))}
              </div>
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
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>Correspondencia de Salida</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>Registro y seguimiento de documentacion enviada al exterior.</p>
        </div>
        <div className="flex gap-2">
          {[
            { key: 'bandeja', label: 'Bandeja', icon: 'outbox' },
            ...(hasRole('R3') ? [{ key: 'ruta', label: 'Ruta sugerida', icon: 'route' }] : []),
            ...((hasRole('R4') || hasRole('R5')) ? [{ key: 'registrar', label: 'Nueva Salida', icon: 'app_registration' }] : [])
          ].map(v => (
            <button key={v.key} onClick={() => { setActiveView(v.key); setError('') }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
              style={{ backgroundColor: activeView === v.key ? 'var(--color-primary)' : 'var(--color-surface-container-high)', color: activeView === v.key ? 'var(--color-on-primary)' : 'var(--color-on-surface)', boxShadow: activeView === v.key ? '0 2px 8px rgba(0,36,73,0.25)' : 'none' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>{v.icon}</span>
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
          <span className="text-sm">Cargando informacion...</span>
        </div>
      ) : activeView === 'ruta' ? rutaContent : activeView === 'bandeja' ? bandejaContent : registrarContent}

      {despacho && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ backgroundColor: 'rgba(47,48,52,0.6)', backdropFilter: 'blur(4px)' }}>
          <div className="w-full max-w-md mx-4 rounded-2xl overflow-hidden" style={{ backgroundColor: 'var(--color-surface-container-lowest)', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
            <div className="px-6 py-5 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <h3 className="text-base font-bold" style={{ color: 'var(--color-primary)' }}>Despachar {despacho.numeroControl}</h3>
              <button onClick={() => setDespacho(null)} className="material-symbols-outlined" style={{ color: 'var(--color-on-surface-variant)' }}>close</button>
            </div>
            <div className="px-6 py-5 flex flex-col gap-4">
              <div className="flex gap-2">
                {[{ k: 'MENSAJERO', l: 'Mensajero interno' }, { k: 'PAQUETERIA', l: 'Paqueteria' }].map(o => (
                  <button key={o.k} onClick={() => setDespachoTipo(o.k)} className="flex-1 py-2 rounded-lg text-sm font-medium"
                    style={{ backgroundColor: despachoTipo === o.k ? 'var(--color-primary)' : 'var(--color-surface-container-high)', color: despachoTipo === o.k ? 'var(--color-on-primary)' : 'var(--color-on-surface)' }}>{o.l}</button>
                ))}
              </div>
              {despachoTipo === 'MENSAJERO' ? (
                <Field label="Nombre del mensajero" id="mensajero" required>
                  <input id="mensajero" value={mensajeroNombre} onChange={e => setMensajeroNombre(e.target.value)} style={inputBase} />
                </Field>
              ) : (
                <>
                  <Field label="Empresa" id="emp" required><input id="emp" value={empresa} onChange={e => setEmpresa(e.target.value)} style={inputBase} /></Field>
                  <Field label="Numero de guia" id="guia" required><input id="guia" value={numeroGuia} onChange={e => setNumeroGuia(e.target.value)} style={inputBase} /></Field>
                  <Field label="Via" id="via"><select id="via" value={viaPaq} onChange={e => setViaPaq(e.target.value)} style={inputBase}><option value="PAQUETERIA_PRIVADA">Paqueteria privada</option><option value="CORREOS_MEXICO">Correos Mexico</option></select></Field>
                </>
              )}
              {despachoError && <p className="text-sm" style={{ color: 'var(--color-error)' }}>{despachoError}</p>}
              <div className="flex gap-3">
                <button onClick={() => setDespacho(null)} className="flex-1 py-2.5 rounded-lg text-sm font-semibold" style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}>Cancelar</button>
                <button onClick={handleDespachar} disabled={despachoTipo === 'MENSAJERO' ? !mensajeroNombre : (!empresa || !numeroGuia)} className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white" style={{ backgroundColor: 'var(--color-primary-container)' }}>Confirmar despacho</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {successData && (
        <SuccessModal
          folio={successData.numeroControl}
          folioLabel="Numero de control asignado"
          rows={[
            { label: 'Tipo', value: successData.tipoDocumento },
            { label: 'Destinatario', value: successData.destinatarioNombre },
            { label: 'Area remitente', value: successData.areaRemitenteNombre },
          ]}
          onClose={() => { setSuccessData(null); setActiveView('bandeja') }}
          onPrint={() => window.print()}
        />
      )}
    </div>
  )
}
