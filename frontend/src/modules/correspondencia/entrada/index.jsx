import { useState, useEffect } from 'react'
import apiClient from '../../../shared/services/apiClient'

export default function EntradaPage() {
  const [activeView, setActiveView] = useState('bandeja') // 'bandeja' | 'registrar'
  const [bandejaItems, setBandejaItems] = useState([])
  const [areas, setAreas] = useState([])
  
  // Loading & Error States
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Form Fields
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

  const fetchBandejaAndAreas = async () => {
    setLoading(true)
    setError('')
    try {
      const [bandejaRes, areasRes] = await Promise.all([
        apiClient.get('/correspondencia/entrada/bandeja'),
        apiClient.get('/catalogo/areas')
      ])
      setBandejaItems(bandejaRes.data || [])
      setAreas(areasRes.data || [])
    } catch (err) {
      setError('Error al conectar con los servicios de correspondencia.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBandejaAndAreas()
  }, [])

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')
    setSuccessMsg('')
    try {
      const payload = {
        tipoDocumento,
        remitenteNombre,
        remitenteInstitucion,
        remitenteCargo,
        remitenteDomicilio,
        remitenteTelefono,
        remitenteEmail,
        areaDestinatariaId: parseInt(areaDestinatariaId, 10),
        asunto,
        numeroFojas: parseInt(numeroFojas, 10),
        anexosDescripcion,
        anexosSoporte,
        confidencial,
        urgente
      }
      const { data } = await apiClient.post('/correspondencia/entrada', payload)
      setSuccessMsg(`Documento registrado con éxito. Folio generado: ${data.folio}`)
      
      // Reset form
      setRemitenteNombre('')
      setRemitenteInstitucion('')
      setRemitenteCargo('')
      setRemitenteDomicilio('')
      setRemitenteTelefono('')
      setRemitenteEmail('')
      setAreaDestinatariaId('')
      setAsunto('')
      setNumeroFojas(1)
      setAnexosDescripcion('')
      setConfidencial(false)
      setUrgente(false)

      // Refresh list
      fetchBandejaAndAreas()
      setActiveView('bandeja')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar la correspondencia de entrada.')
    }
  }

  return (
    <div className="flex flex-col gap-lg max-w-6xl mx-auto animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md border-b border-outline-variant pb-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary">
            Correspondencia de Entrada
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Recepción, registro y distribución de documentación externa.
          </p>
        </div>
        <div className="flex gap-sm">
          <button
            onClick={() => setActiveView('bandeja')}
            className={`px-md py-sm rounded-full font-label-sm text-label-sm flex items-center gap-xs transition-colors duration-150 ${
              activeView === 'bandeja'
                ? 'bg-primary text-on-primary font-semibold'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>inbox</span>
            Bandeja de Entrada
          </button>
          <button
            onClick={() => setActiveView('registrar')}
            className={`px-md py-sm rounded-full font-label-sm text-label-sm flex items-center gap-xs transition-colors duration-150 ${
              activeView === 'registrar'
                ? 'bg-primary text-on-primary font-semibold'
                : 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
            }`}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>app_registration</span>
            Registrar Entrada
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-error-container text-on-error-container rounded-lg p-md flex items-start gap-sm">
          <span className="material-symbols-outlined text-error">error</span>
          <p className="font-body-md text-body-md">{error}</p>
        </div>
      )}

      {successMsg && (
        <div className="bg-primary-container text-on-primary-container rounded-lg p-md flex items-start gap-sm">
          <span className="material-symbols-outlined text-primary">check_circle</span>
          <p className="font-body-md text-body-md font-semibold">{successMsg}</p>
        </div>
      )}

      {/* Main Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-xl gap-sm text-on-surface-variant">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
          <span className="font-body-md text-body-md">Procesando información...</span>
        </div>
      ) : activeView === 'bandeja' ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md md:p-lg flex flex-col gap-md">
          <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-xs">
            <span className="material-symbols-outlined">mark_email_unread</span>
            Documentos en Bandeja Reciente
          </h3>

          {bandejaItems.length === 0 ? (
            <p className="text-on-surface-variant text-center py-xl font-body-md">
              No hay documentos pendientes o registrados en la bandeja.
            </p>
          ) : (
            <div className="overflow-x-auto">
              {/* Desktop Table View */}
              <table className="hidden md:table w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm bg-surface-container-low">
                    <th className="py-sm px-md">Folio</th>
                    <th className="py-sm px-md">Remitente</th>
                    <th className="py-sm px-md">Asunto</th>
                    <th className="py-sm px-md">Área Destino</th>
                    <th className="py-sm px-md">Estado</th>
                    <th className="py-sm px-md">Fecha Recibido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {bandejaItems.map((item) => (
                    <tr key={item.id} className="hover:bg-surface-container-lowest/50 font-body-md text-body-md">
                      <td className="py-md px-md font-semibold text-primary">{item.folio}</td>
                      <td className="py-md px-md">
                        <div className="flex flex-col">
                          <span className="font-medium">{item.remitenteNombre}</span>
                          <span className="text-xs text-on-surface-variant">{item.remitenteInstitucion}</span>
                        </div>
                      </td>
                      <td className="py-md px-md max-w-xs truncate">{item.asunto}</td>
                      <td className="py-md px-md text-secondary font-medium">{item.areaDestinatariaNombre}</td>
                      <td className="py-md px-md">
                        <span className={`inline-block px-sm py-0.5 rounded-full text-[11px] font-semibold ${
                          item.urgente ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'
                        }`}>
                          {item.estado}
                        </span>
                      </td>
                      <td className="py-md px-md text-on-surface-variant">
                        {new Date(item.fechaRecepcion).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Mobile Card Grid View */}
              <div className="md:hidden flex flex-col gap-md">
                {bandejaItems.map((item) => (
                  <div key={item.id} className="bg-surface-container-low p-md rounded-lg border border-outline-variant flex flex-col gap-xs">
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-primary text-body-md">{item.folio}</span>
                      <span className={`px-sm py-0.5 rounded-full text-[10px] font-semibold ${
                        item.urgente ? 'bg-error-container text-on-error-container' : 'bg-secondary-container text-on-secondary-container'
                      }`}>
                        {item.estado}
                      </span>
                    </div>
                    <div className="text-xs text-on-surface-variant font-medium">
                      De: {item.remitenteNombre} ({item.remitenteInstitucion || 'Particular'})
                    </div>
                    <p className="font-body-md text-body-md text-on-surface font-medium mt-1">{item.asunto}</p>
                    <div className="flex justify-between items-center text-xs text-on-surface-variant border-t border-outline-variant pt-xs mt-xs">
                      <span>Destino: {item.areaDestinatariaNombre}</span>
                      <span>{new Date(item.fechaRecepcion).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md md:p-lg">
          <form onSubmit={handleRegister} className="flex flex-col gap-lg">
            <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-xs border-b border-outline-variant pb-xs">
              <span className="material-symbols-outlined">edit_document</span>
              Formulario de Captura (Ventanilla)
            </h3>

            {/* Secciones del Formulario */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              
              {/* Sección Remitente */}
              <div className="flex flex-col gap-md">
                <h4 className="font-semibold text-secondary text-body-md uppercase tracking-wider border-l-2 border-secondary pl-xs">
                  Datos del Remitente
                </h4>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="rem-nombre" className="font-label-sm text-label-sm text-on-surface-variant">
                    Nombre del Remitente *
                  </label>
                  <input
                    type="text"
                    id="rem-nombre"
                    value={remitenteNombre}
                    onChange={(e) => setRemitenteNombre(e.target.value)}
                    placeholder="Ej. Lic. Juan Pérez"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="rem-inst" className="font-label-sm text-label-sm text-on-surface-variant">
                      Institución / Entidad
                    </label>
                    <input
                      type="text"
                      id="rem-inst"
                      value={remitenteInstitucion}
                      onChange={(e) => setRemitenteInstitucion(e.target.value)}
                      placeholder="Ej. INAI"
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="rem-cargo" className="font-label-sm text-label-sm text-on-surface-variant">
                      Cargo del Remitente
                    </label>
                    <input
                      type="text"
                      id="rem-cargo"
                      value={remitenteCargo}
                      onChange={(e) => setRemitenteCargo(e.target.value)}
                      placeholder="Ej. Director General"
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="rem-dom" className="font-label-sm text-label-sm text-on-surface-variant">
                    Domicilio
                  </label>
                  <textarea
                    id="rem-dom"
                    value={remitenteDomicilio}
                    onChange={(e) => setRemitenteDomicilio(e.target.value)}
                    placeholder="Dirección completa del remitente..."
                    rows={2}
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="rem-tel" className="font-label-sm text-label-sm text-on-surface-variant">
                      Teléfono
                    </label>
                    <input
                      type="text"
                      id="rem-tel"
                      value={remitenteTelefono}
                      onChange={(e) => setRemitenteTelefono(e.target.value)}
                      placeholder="55-1234-5678"
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="rem-mail" className="font-label-sm text-label-sm text-on-surface-variant">
                      Correo Electrónico
                    </label>
                    <input
                      type="email"
                      id="rem-mail"
                      value={remitenteEmail}
                      onChange={(e) => setRemitenteEmail(e.target.value)}
                      placeholder="juan@entidad.gob.mx"
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>
                </div>
              </div>

              {/* Sección Documento e Institución */}
              <div className="flex flex-col gap-md">
                <h4 className="font-semibold text-secondary text-body-md uppercase tracking-wider border-l-2 border-secondary pl-xs">
                  Clasificación y Destino
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="doc-tipo" className="font-label-sm text-label-sm text-on-surface-variant">
                      Tipo de Documento *
                    </label>
                    <select
                      id="doc-tipo"
                      value={tipoDocumento}
                      onChange={(e) => setTipoDocumento(e.target.value)}
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    >
                      <option value="OFICIO">OFICIO</option>
                      <option value="CIRCULAR">CIRCULAR</option>
                      <option value="SOLICITUD">SOLICITUD</option>
                      <option value="EXPEDIENTE">EXPEDIENTE</option>
                      <option value="OTRO">OTRO</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label htmlFor="doc-area" className="font-label-sm text-label-sm text-on-surface-variant">
                      Área Destinataria *
                    </label>
                    <select
                      id="doc-area"
                      value={areaDestinatariaId}
                      onChange={(e) => setAreaDestinatariaId(e.target.value)}
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                      required
                    >
                      <option value="">-- Seleccionar Área --</option>
                      {areas.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="doc-asunto" className="font-label-sm text-label-sm text-on-surface-variant">
                    Asunto / Resumen del Documento *
                  </label>
                  <input
                    type="text"
                    id="doc-asunto"
                    value={asunto}
                    onChange={(e) => setAsunto(e.target.value)}
                    placeholder="Descripción rápida del trámite"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <div className="flex flex-col gap-xs">
                    <label htmlFor="doc-fojas" className="font-label-sm text-label-sm text-on-surface-variant">
                      Número de Fojas (Hojas)
                    </label>
                    <input
                      type="number"
                      id="doc-fojas"
                      value={numeroFojas}
                      onChange={(e) => setNumeroFojas(e.target.value)}
                      min={1}
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    />
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label htmlFor="doc-anexos-sop" className="font-label-sm text-label-sm text-on-surface-variant">
                      Soporte de Anexos
                    </label>
                    <select
                      id="doc-anexos-sop"
                      value={anexosSoporte}
                      onChange={(e) => setAnexosSoporte(e.target.value)}
                      className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    >
                      <option value="FISICO">Físico</option>
                      <option value="DIGITAL">Digital</option>
                      <option value="AMBOS">Ambos</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="doc-anexos-desc" className="font-label-sm text-label-sm text-on-surface-variant">
                    Descripción de los Anexos
                  </label>
                  <textarea
                    id="doc-anexos-desc"
                    value={anexosDescripcion}
                    onChange={(e) => setAnexosDescripcion(e.target.value)}
                    placeholder="Ej. CD adjunto, copia de identificación..."
                    rows={2}
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary resize-none"
                  />
                </div>

                {/* Flags / Switches */}
                <div className="flex gap-lg mt-sm bg-surface-container-low p-sm rounded border border-outline-variant">
                  <label className="flex items-center gap-xs font-label-sm text-label-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={confidencial}
                      onChange={(e) => setConfidencial(e.target.checked)}
                      className="rounded border-surface-variant text-primary focus:ring-primary w-4 h-4"
                    />
                    <span className="material-symbols-outlined text-outline" style={{ fontSize: '18px' }}>lock</span>
                    ¿Es Confidencial?
                  </label>

                  <label className="flex items-center gap-xs font-label-sm text-label-sm cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={urgente}
                      onChange={(e) => setUrgente(e.target.checked)}
                      className="rounded border-surface-variant text-primary focus:ring-primary w-4 h-4"
                    />
                    <span className="material-symbols-outlined text-error" style={{ fontSize: '18px' }}>priority_high</span>
                    ¿Es Urgente?
                  </label>
                </div>
              </div>

            </div>

            {/* Acciones del Formulario */}
            <div className="flex justify-end gap-sm border-t border-outline-variant pt-md mt-md">
              <button
                type="button"
                onClick={() => {
                  setActiveView('bandeja')
                  setError('')
                }}
                className="px-md py-sm bg-surface-container-high hover:bg-surface-container-highest text-on-surface font-headline-sm text-headline-sm rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-lg py-sm bg-primary text-on-primary font-headline-sm text-headline-sm rounded-lg flex items-center gap-xs hover:opacity-90 transition-opacity"
              >
                <span className="material-symbols-outlined">save</span>
                Registrar Entrada
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
