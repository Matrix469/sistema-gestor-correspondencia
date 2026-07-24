import { useState, useEffect } from 'react'
import apiClient from '../../shared/services/apiClient'

/** Componente de input estilizado */
function Field({ label, id, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wider"
        style={{ color: 'var(--color-on-surface-variant)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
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

/** HU07 — Gestión de Catálogo: Series Documentales y Áreas Administrativas */
export default function CatalogoPage() {
  const [activeTab, setActiveTab] = useState('series')
  const [series, setSeries] = useState([])
  const [areas, setAreas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMsg, setSuccessMsg] = useState('')

  // Form States — Series
  const [serieCode, setSerieCode] = useState('')
  const [serieName, setSerieName] = useState('')
  const [serieDesc, setSerieDesc] = useState('')
  const [serieAreaId, setSerieAreaId] = useState('')

  // Form States — Áreas
  const [areaCode, setAreaCode] = useState('')
  const [areaName, setAreaName] = useState('')
  const [areaParentId, setAreaParentId] = useState('')

  const showSuccess = (msg) => {
    setSuccessMsg(msg)
    setTimeout(() => setSuccessMsg(''), 3500)
  }

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const [seriesRes, areasRes] = await Promise.all([
        apiClient.get('/catalogo/series'),
        apiClient.get('/catalogo/areas'),
      ])
      setSeries(seriesRes.data || [])
      setAreas(areasRes.data || [])
    } catch {
      setError('No se pudo conectar con el servidor. Verifica que el backend esté corriendo.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const handleCreateSerie = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await apiClient.post('/catalogo/series', {
        codigo: serieCode,
        nombre: serieName,
        descripcion: serieDesc,
        areaId: serieAreaId ? parseInt(serieAreaId, 10) : null,
      })
      setSerieCode(''); setSerieName(''); setSerieDesc(''); setSerieAreaId('')
      showSuccess('Serie documental creada correctamente.')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la serie documental.')
    }
  }

  const handleCreateArea = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await apiClient.post('/catalogo/areas', {
        codigo: areaCode,
        nombre: areaName,
        parentAreaId: areaParentId ? parseInt(areaParentId, 10) : null,
      })
      setAreaCode(''); setAreaName(''); setAreaParentId('')
      showSuccess('Unidad administrativa creada correctamente.')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la unidad administrativa.')
    }
  }

  const tabs = [
    { key: 'series', label: 'Series Documentales', icon: 'folder_open', count: series.length },
    { key: 'areas', label: 'Áreas Administrativas', icon: 'corporate_fare', count: areas.length },
  ]

  return (
    <div className="flex flex-col gap-6">

      {/* ── Encabezado de sección ── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
            Clasificación Archivística y Estructura
          </h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
            Gestione el Cuadro General de Clasificación (SIA) y el organigrama de áreas.
          </p>
        </div>
        <button
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-full transition-colors disabled:opacity-50"
          style={{
            backgroundColor: 'var(--color-surface-container-high)',
            color: 'var(--color-on-surface)',
            border: '1px solid var(--color-outline-variant)'
          }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>
            {loading ? 'hourglass_top' : 'refresh'}
          </span>
          Actualizar
        </button>
      </div>

      {/* ── Mensajes de estado ── */}
      {error && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
          <p>{error}</p>
        </div>
      )}
      {successMsg && (
        <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
          style={{ backgroundColor: '#dcfce7', color: '#166534', border: '1px solid #bbf7d0' }}>
          <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: '#16a34a', fontVariationSettings: '"FILL" 1' }}>check_circle</span>
          <p>{successMsg}</p>
        </div>
      )}

      {/* ── Tabs ── */}
      <div className="flex gap-1 border-b" style={{ borderColor: 'var(--color-outline-variant)' }}>
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className="flex items-center gap-2 px-4 pb-3 pt-1 text-sm font-medium border-b-2 transition-all duration-200"
            style={{
              borderBottomColor: activeTab === tab.key ? 'var(--color-primary)' : 'transparent',
              color: activeTab === tab.key ? 'var(--color-primary)' : 'var(--color-on-surface-variant)',
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: activeTab === tab.key ? '"FILL" 1' : '"FILL" 0' }}>
              {tab.icon}
            </span>
            {tab.label}
            <span
              className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
              style={{
                backgroundColor: activeTab === tab.key ? '#0a3a6b' : 'var(--color-surface-container-high)',
                color: activeTab === tab.key ? '#ffffff' : 'var(--color-on-surface-variant)',
              }}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* ── Loading ── */}
      {loading ? (
        <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin"
            style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
          <span className="text-sm">Cargando información...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ──────── Panel principal: tabla ──────── */}
          <div className="lg:col-span-2">
            <div
              className="rounded-xl overflow-hidden"
              style={{
                backgroundColor: 'var(--color-surface-container-lowest)',
                border: '1px solid var(--color-outline-variant)',
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
              }}
            >
              {/* Cabecera de la tabla */}
              <div className="flex items-center justify-between px-5 py-4"
                style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
                <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-primary)' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: '"FILL" 1' }}>
                    {activeTab === 'series' ? 'folder_open' : 'account_tree'}
                  </span>
                  {activeTab === 'series' ? 'Series del Cuadro General' : 'Organigrama de Áreas'}
                </h3>
              </div>

              {/* Tabla (desktop) */}
              {activeTab === 'series' ? (
                series.length === 0 ? (
                  <EmptyState message="No hay series registradas en el catálogo." icon="folder_off" />
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
                            <Th>Código</Th>
                            <Th>Nombre</Th>
                            <Th>Descripción</Th>
                            <Th>Área Asignada</Th>
                          </tr>
                        </thead>
                        <tbody style={{ borderTop: '1px solid var(--color-outline-variant)' }}>
                          {series.map((s) => (
                            <tr key={s.id}
                              className="group transition-colors"
                              style={{ borderBottom: '1px solid var(--color-outline-variant)' }}
                              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-container-low)'}
                              onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
                            >
                              <td className="px-5 py-3.5">
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded"
                                  style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                                  {s.codigo}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 font-medium" style={{ color: 'var(--color-on-surface)' }}>{s.nombre}</td>
                              <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                                {s.descripcion || '—'}
                              </td>
                              <td className="px-5 py-3.5">
                                {s.areaNombre ? (
                                  <span className="text-xs px-2 py-0.5 rounded-full font-medium"
                                    style={{ backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>
                                    {s.areaNombre}
                                  </span>
                                ) : (
                                  <span className="text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>—</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {/* Cards móvil */}
                    <div className="md:hidden p-4 flex flex-col gap-3">
                      {series.map((s) => (
                        <div key={s.id} className="p-4 rounded-lg" style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                          <div className="flex justify-between items-start mb-1">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>{s.codigo}</span>
                            {s.areaNombre && <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>{s.areaNombre}</span>}
                          </div>
                          <p className="text-sm font-semibold mt-1" style={{ color: 'var(--color-on-surface)' }}>{s.nombre}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>{s.descripcion || '—'}</p>
                        </div>
                      ))}
                    </div>
                  </>
                )
              ) : (
                areas.length === 0 ? (
                  <EmptyState message="No hay unidades administrativas registradas." icon="corporate_fare" />
                ) : (
                  <>
                    <div className="hidden md:block overflow-x-auto">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr style={{ backgroundColor: 'var(--color-surface-container-low)', color: 'var(--color-on-surface-variant)' }}>
                            <Th>Clave</Th>
                            <Th>Nombre del Área</Th>
                            <Th>Depende de</Th>
                          </tr>
                        </thead>
                        <tbody>
                          {areas.map((a) => (
                            <tr key={a.id}
                              className="transition-colors"
                              style={{ borderBottom: '1px solid var(--color-outline-variant)' }}
                              onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--color-surface-container-low)'}
                              onMouseLeave={e => e.currentTarget.style.backgroundColor = ''}
                            >
                              <td className="px-5 py-3.5">
                                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded"
                                  style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
                                  {a.codigo}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 font-medium" style={{ color: 'var(--color-on-surface)' }}>{a.nombre}</td>
                              <td className="px-5 py-3.5 text-xs" style={{ color: 'var(--color-on-surface-variant)' }}>
                                {a.parentAreaNombre ? (
                                  <span className="flex items-center gap-1">
                                    <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>subdirectory_arrow_right</span>
                                    {a.parentAreaNombre}
                                  </span>
                                ) : (
                                  <span className="font-medium" style={{ color: 'var(--color-secondary)' }}>Nivel Central</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div className="md:hidden p-4 flex flex-col gap-3">
                      {areas.map((a) => (
                        <div key={a.id} className="p-4 rounded-lg" style={{ backgroundColor: 'var(--color-surface-container-low)', border: '1px solid var(--color-outline-variant)' }}>
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>{a.codigo}</span>
                          <p className="text-sm font-semibold mt-1" style={{ color: 'var(--color-on-surface)' }}>{a.nombre}</p>
                          {a.parentAreaNombre && <p className="text-xs mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>↳ {a.parentAreaNombre}</p>}
                        </div>
                      ))}
                    </div>
                  </>
                )
              )}
            </div>
          </div>

          {/* ──────── Panel lateral: formulario ──────── */}
          <div
            className="rounded-xl p-5 flex flex-col gap-5 h-fit"
            style={{
              backgroundColor: 'var(--color-surface-container-lowest)',
              border: '1px solid var(--color-outline-variant)',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)'
            }}
          >
            <div className="flex items-center gap-2 pb-4" style={{ borderBottom: '1px solid var(--color-outline-variant)' }}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center"
                style={{ backgroundColor: 'var(--color-primary-fixed)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px', color: 'var(--color-primary)', fontVariationSettings: '"FILL" 1' }}>
                  add_circle
                </span>
              </div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>
                {activeTab === 'series' ? 'Nueva Serie' : 'Nueva Área'}
              </h3>
            </div>

            {activeTab === 'series' ? (
              <form onSubmit={handleCreateSerie} className="flex flex-col gap-4">
                <Field label="Código de Serie" id="s-code">
                  <input type="text" id="s-code" value={serieCode}
                    onChange={(e) => setSerieCode(e.target.value)}
                    placeholder="Ej. 1S" style={inputStyle} required />
                </Field>
                <Field label="Nombre de Serie" id="s-name">
                  <input type="text" id="s-name" value={serieName}
                    onChange={(e) => setSerieName(e.target.value)}
                    placeholder="Ej. Oficios de Solicitud" style={inputStyle} required />
                </Field>
                <Field label="Descripción" id="s-desc">
                  <textarea id="s-desc" value={serieDesc}
                    onChange={(e) => setSerieDesc(e.target.value)}
                    placeholder="Describe el propósito archivístico..."
                    rows={3} style={{ ...inputStyle, resize: 'none' }} />
                </Field>
                <Field label="Área Responsable" id="s-area">
                  <select id="s-area" value={serieAreaId}
                    onChange={(e) => setSerieAreaId(e.target.value)}
                    style={inputStyle}>
                    <option value="">-- Seleccionar Área --</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>{a.nombre} ({a.codigo})</option>
                    ))}
                  </select>
                </Field>
                <SaveButton label="Guardar Serie" />
              </form>
            ) : (
              <form onSubmit={handleCreateArea} className="flex flex-col gap-4">
                <Field label="Clave / Código de Área" id="a-code">
                  <input type="text" id="a-code" value={areaCode}
                    onChange={(e) => setAreaCode(e.target.value)}
                    placeholder="Ej. DRMSG" style={inputStyle} required />
                </Field>
                <Field label="Nombre Completo del Área" id="a-name">
                  <input type="text" id="a-name" value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    placeholder="Ej. Dirección de Recursos Materiales" style={inputStyle} required />
                </Field>
                <Field label="Unidad Jerárquica Superior" id="a-parent">
                  <select id="a-parent" value={areaParentId}
                    onChange={(e) => setAreaParentId(e.target.value)}
                    style={inputStyle}>
                    <option value="">-- Ninguna (Nivel Central) --</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>{a.nombre} ({a.codigo})</option>
                    ))}
                  </select>
                </Field>
                <SaveButton label="Guardar Área" />
              </form>
            )}
          </div>

        </div>
      )}
    </div>
  )
}

function Th({ children }) {
  return (
    <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider"
      style={{ color: 'var(--color-on-surface-variant)' }}>
      {children}
    </th>
  )
}

function EmptyState({ message, icon }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-3"
      style={{ color: 'var(--color-on-surface-variant)' }}>
      <span className="material-symbols-outlined" style={{ fontSize: '44px', opacity: 0.4 }}>{icon}</span>
      <p className="text-sm text-center px-8">{message}</p>
    </div>
  )
}

function SaveButton({ label }) {
  return (
    <button
      type="submit"
      className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all duration-200"
      style={{
        backgroundColor: 'var(--color-primary-container)',
        color: 'var(--color-on-primary)',
        boxShadow: '0 2px 6px rgba(10,58,107,0.25)'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.9' }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1' }}
    >
      <span className="material-symbols-outlined" style={{ fontSize: '18px', fontVariationSettings: '"FILL" 1' }}>save</span>
      {label}
    </button>
  )
}
