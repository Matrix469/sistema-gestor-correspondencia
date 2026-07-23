import { useState, useEffect } from 'react'
import apiClient from '../../shared/services/apiClient'

export default function CatalogoPage() {
  const [activeTab, setActiveTab] = useState('series') // 'series' | 'areas'
  const [series, setSeries] = useState([])
  const [areas, setAreas] = useState([])
  
  // Loading & Error States
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  // Form States - Series
  const [serieCode, setSerieCode] = useState('')
  const [serieName, setSerieName] = useState('')
  const [serieDesc, setSerieDesc] = useState('')
  const [serieAreaId, setSerieAreaId] = useState('')

  // Form States - Areas
  const [areaCode, setAreaCode] = useState('')
  const [areaName, setAreaName] = useState('')
  const [areaParentId, setAreaParentId] = useState('')

  const fetchData = async () => {
    setLoading(true)
    setError('')
    try {
      const [seriesRes, areasRes] = await Promise.all([
        apiClient.get('/catalogo/series'),
        apiClient.get('/catalogo/areas')
      ])
      setSeries(seriesRes.data || [])
      setAreas(areasRes.data || [])
    } catch (err) {
      setError('Error al cargar la información del catálogo. Revisa la conexión con el servidor.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCreateSerie = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        code: serieCode,
        name: serieName,
        description: serieDesc,
        areaId: serieAreaId ? parseInt(serieAreaId, 10) : null
      }
      await apiClient.post('/catalogo/series', payload)
      setSerieCode('')
      setSerieName('')
      setSerieDesc('')
      setSerieAreaId('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la serie documental.')
    }
  }

  const handleCreateArea = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const payload = {
        code: areaCode,
        name: areaName,
        parentAreaId: areaParentId ? parseInt(areaParentId, 10) : null
      }
      await apiClient.post('/catalogo/areas', payload)
      setAreaCode('')
      setAreaName('')
      setAreaParentId('')
      fetchData()
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la unidad administrativa.')
    }
  }

  return (
    <div className="flex flex-col gap-lg max-w-5xl mx-auto animate-in fade-in duration-200">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-md border-b border-outline-variant pb-md">
        <div>
          <h1 className="font-headline-lg text-headline-lg text-primary">
            Clasificación Archivística y Estructura
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant mt-1">
            Gestione el Cuadro General de Clasificación (SIA) y el organigrama de áreas.
          </p>
        </div>
        <button
          onClick={fetchData}
          className="flex items-center gap-xs bg-surface-container-high text-on-surface hover:bg-surface-container-highest px-md py-sm rounded-full font-label-sm text-label-sm transition-colors duration-150"
        >
          <span className="material-symbols-outlined" style={{ fontSize: '18px' }}>refresh</span>
          Actualizar
        </button>
      </div>

      {error && (
        <div className="bg-error-container text-on-error-container rounded-lg p-md flex items-start gap-sm">
          <span className="material-symbols-outlined text-error">error</span>
          <div>
            <span className="font-semibold text-body-md">Atención:</span>
            <p className="font-body-md text-body-md mt-1">{error}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-outline-variant gap-sm">
        <button
          onClick={() => setActiveTab('series')}
          className={`flex items-center gap-xs px-md py-sm font-headline-sm text-headline-sm border-b-2 transition-all duration-200 ${
            activeTab === 'series'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined">folder</span>
          Series Documentales
        </button>
        <button
          onClick={() => setActiveTab('areas')}
          className={`flex items-center gap-xs px-md py-sm font-headline-sm text-headline-sm border-b-2 transition-all duration-200 ${
            activeTab === 'areas'
              ? 'border-primary text-primary font-semibold'
              : 'border-transparent text-on-surface-variant hover:text-on-surface hover:border-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined">corporate_fare</span>
          Áreas Administrativas
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-xl gap-sm text-on-surface-variant">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent"></div>
          <span className="font-body-md text-body-md">Cargando información...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Main List */}
          <div className="lg:col-span-2 flex flex-col gap-md">
            {activeTab === 'series' ? (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md md:p-lg flex flex-col gap-md">
                <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-xs">
                  <span className="material-symbols-outlined">list</span>
                  Series del Cuadro General
                </h3>
                {series.length === 0 ? (
                  <p className="text-on-surface-variant text-center py-lg font-body-md">
                    No hay series registradas en el catálogo.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    {/* Desktop View */}
                    <table className="hidden md:table w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm bg-surface-container-low">
                          <th className="py-sm px-md">Código</th>
                          <th className="py-sm px-md">Nombre</th>
                          <th className="py-sm px-md">Descripción</th>
                          <th className="py-sm px-md">Área Asignada</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {series.map((s) => (
                          <tr key={s.id} className="hover:bg-surface-container-lowest/50 font-body-md text-body-md">
                            <td className="py-md px-md font-semibold text-primary">{s.code}</td>
                            <td className="py-md px-md">{s.name}</td>
                            <td className="py-md px-md text-on-surface-variant">{s.description || 'Sin descripción'}</td>
                            <td className="py-md px-md text-secondary font-medium">
                              {s.areaName || 'Sin área asignada'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Mobile View (Cards) */}
                    <div className="md:hidden flex flex-col gap-sm">
                      {series.map((s) => (
                        <div key={s.id} className="bg-surface-container-low p-md rounded-lg border border-outline-variant flex flex-col gap-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-primary text-body-md">{s.code}</span>
                            <span className="text-[11px] bg-secondary-container text-on-secondary-container px-sm py-0.5 rounded-full font-medium">
                              {s.areaName || 'General'}
                            </span>
                          </div>
                          <h4 className="font-semibold text-on-surface text-body-md">{s.name}</h4>
                          <p className="text-on-surface-variant text-xs mt-1">{s.description || 'Sin descripción'}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md md:p-lg flex flex-col gap-md">
                <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-xs">
                  <span className="material-symbols-outlined">account_tree</span>
                  Áreas del Organigrama
                </h3>
                {areas.length === 0 ? (
                  <p className="text-on-surface-variant text-center py-lg font-body-md">
                    No hay unidades administrativas registradas.
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    {/* Desktop View */}
                    <table className="hidden md:table w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-outline-variant text-on-surface-variant font-label-sm text-label-sm bg-surface-container-low">
                          <th className="py-sm px-md">Código</th>
                          <th className="py-sm px-md">Nombre</th>
                          <th className="py-sm px-md">Depende de</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-outline-variant">
                        {areas.map((a) => (
                          <tr key={a.id} className="hover:bg-surface-container-lowest/50 font-body-md text-body-md">
                            <td className="py-md px-md font-semibold text-primary">{a.code}</td>
                            <td className="py-md px-md">{a.name}</td>
                            <td className="py-md px-md text-on-surface-variant">
                              {a.parentAreaName || 'Nivel Central'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {/* Mobile View (Cards) */}
                    <div className="md:hidden flex flex-col gap-sm">
                      {areas.map((a) => (
                        <div key={a.id} className="bg-surface-container-low p-md rounded-lg border border-outline-variant flex flex-col gap-xs">
                          <span className="font-semibold text-primary text-body-md">{a.code}</span>
                          <h4 className="font-semibold text-on-surface text-body-md">{a.name}</h4>
                          {a.parentAreaName && (
                            <div className="flex items-center gap-xs text-on-surface-variant text-xs mt-1">
                              <span className="material-symbols-outlined" style={{ fontSize: '14px' }}>subheader</span>
                              <span>Depende de: {a.parentAreaName}</span>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Creation Form Panel */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-lg p-md md:p-lg flex flex-col gap-md h-fit">
            <h3 className="font-headline-sm text-headline-sm text-primary flex items-center gap-xs">
              <span className="material-symbols-outlined">add_circle</span>
              {activeTab === 'series' ? 'Nueva Serie' : 'Nueva Área'}
            </h3>

            {activeTab === 'series' ? (
              <form onSubmit={handleCreateSerie} className="flex flex-col gap-md">
                <div className="flex flex-col gap-xs">
                  <label htmlFor="s-code" className="font-label-sm text-label-sm text-on-surface-variant">
                    Código de Serie
                  </label>
                  <input
                    type="text"
                    id="s-code"
                    value={serieCode}
                    onChange={(e) => setSerieCode(e.target.value)}
                    placeholder="Ej. 1S"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="s-name" className="font-label-sm text-label-sm text-on-surface-variant">
                    Nombre de Serie
                  </label>
                  <input
                    type="text"
                    id="s-name"
                    value={serieName}
                    onChange={(e) => setSerieName(e.target.value)}
                    placeholder="Ej. Oficios de Solicitud"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="s-desc" className="font-label-sm text-label-sm text-on-surface-variant">
                    Descripción
                  </label>
                  <textarea
                    id="s-desc"
                    value={serieDesc}
                    onChange={(e) => setSerieDesc(e.target.value)}
                    placeholder="Describe el propósito archivístico..."
                    rows={3}
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary resize-none"
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="s-area" className="font-label-sm text-label-sm text-on-surface-variant">
                    Área Responsable
                  </label>
                  <select
                    id="s-area"
                    value={serieAreaId}
                    onChange={(e) => setSerieAreaId(e.target.value)}
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                  >
                    <option value="">-- Seleccionar Área --</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-primary text-on-primary font-headline-sm text-headline-sm py-sm rounded-lg flex items-center justify-center gap-xs hover:opacity-90 transition-opacity"
                >
                  <span className="material-symbols-outlined">save</span>
                  Guardar Serie
                </button>
              </form>
            ) : (
              <form onSubmit={handleCreateArea} className="flex flex-col gap-md">
                <div className="flex flex-col gap-xs">
                  <label htmlFor="a-code" className="font-label-sm text-label-sm text-on-surface-variant">
                    Clave / Código de Área
                  </label>
                  <input
                    type="text"
                    id="a-code"
                    value={areaCode}
                    onChange={(e) => setAreaCode(e.target.value)}
                    placeholder="Ej. DRMSG"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="a-name" className="font-label-sm text-label-sm text-on-surface-variant">
                    Nombre Completo del Área
                  </label>
                  <input
                    type="text"
                    id="a-name"
                    value={areaName}
                    onChange={(e) => setAreaName(e.target.value)}
                    placeholder="Ej. Dirección de Recursos Materiales"
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                    required
                  />
                </div>

                <div className="flex flex-col gap-xs">
                  <label htmlFor="a-parent" className="font-label-sm text-label-sm text-on-surface-variant">
                    Unidad Jerárquica Superior
                  </label>
                  <select
                    id="a-parent"
                    value={areaParentId}
                    onChange={(e) => setAreaParentId(e.target.value)}
                    className="border border-surface-variant rounded bg-surface-container-lowest py-sm px-sm font-body-md text-body-md text-on-surface focus:outline-none focus:border-secondary"
                  >
                    <option value="">-- Ninguna (Nivel Central) --</option>
                    {areas.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="bg-primary text-on-primary font-headline-sm text-headline-sm py-sm rounded-lg flex items-center justify-center gap-xs hover:opacity-90 transition-opacity"
                >
                  <span className="material-symbols-outlined">save</span>
                  Guardar Área
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
