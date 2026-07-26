import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../../shared/services/apiClient'
import { useAuth } from '../../shared/hooks/useAuth'
import { LoadingState, ErrorState } from './components'

/** HU06 — Dashboard del Coordinador de Archivos (R2): estado del catálogo (SIA). */
export default function DashboardCatalogo() {
  const { user } = useAuth()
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

  const seriesTotal = data.seriesTotal ?? 0
  const seriesActivas = data.seriesActivas ?? 0
  const subseriesTotal = data.subseriesTotal ?? 0
  const subseriesActivas = data.subseriesActivas ?? 0
  const areasTotal = data.areasTotal ?? 0

  // Generar número de chips de áreas (mínimo 1 para visualizar)
  const areaCount = Math.max(areasTotal, 1)
  const areaChips = Array.from({ length: areaCount }, (_, i) => String(i + 1).padStart(2, '0'))

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Encabezado principal ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-22px font-extrabold text-[#101828] leading-snug" style={{ fontFamily: "'Manrope', sans-serif" }}>
            Hola, {user?.nombreCompleto?.split(' ')[0] || user?.username || 'Coordinador'}
          </h1>
          <p className="text-xs md:text-13px text-[#8891A3] mt-0.5 font-medium">
            Panel de control · Coordinador de Archivos
          </p>
        </div>
        <div
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase shrink-0 w-fit"
          style={{ backgroundColor: '#EAEDFB', color: '#2E3FAE', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Coordinador de Archivos
        </div>
      </div>

      {/* ── Stats (Editorial style: 4 tarjetas con acento en el borde inferior) ── */}
      <div className="bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E8F1] shadow-xs">
        {/* Series totales */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M20 7h-3a2 2 0 0 1-2-2V2" />
            <path d="M9 22H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9l7 7v9a2 2 0 0 1-2 2h-1" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {seriesTotal}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Series totales</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#6E86E8]" />
        </div>

        {/* Series activas */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {seriesActivas}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Series activas</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#1E9E63]" />
        </div>

        {/* Subseries */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
            <path d="M12 11v6M9 14h6" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {subseriesTotal}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Subseries</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#8891A3]" />
        </div>

        {/* Subseries activas */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M9 11l3 3L22 4" />
            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {subseriesActivas}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Subseries activas</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#8891A3]" />
        </div>
      </div>

      {/* ── Grid: Estructura del Catálogo (Árbol) + Áreas registradas ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Panel Izquierdo: Estructura del Catálogo (span 7) */}
        <div className="lg:col-span-7 bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-6 py-5 border-b border-[#E4E8F1]">
              <h2 className="text-base font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Estructura del catálogo
              </h2>
              <p className="text-xs text-[#8891A3] mt-1">Jerarquía de series y subseries documentales</p>
            </div>

            {/* Tree View */}
            <div className="p-6 md:p-8 flex flex-col items-center">
              {/* Parent Node (Series) */}
              <div className="w-full max-w-sm border-1.5 border-[#6E86E8] rounded-2xl p-3.5 md:p-4 flex items-center justify-between bg-[#EAEDFB]/60 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#3E57D6] text-white flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20 7h-3a2 2 0 0 1-2-2V2" />
                      <path d="M9 22H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9l7 7v9a2 2 0 0 1-2 2h-1" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                      Series
                    </div>
                    <div className="text-xs text-[#8891A3]">Nivel superior del catálogo</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
                    {seriesTotal}
                  </div>
                  <div className="text-[10.5px] font-semibold text-[#1E9E63] mt-0.5">
                    {seriesActivas} activa{seriesActivas === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              {/* Vertical Connector Line */}
              <div className="relative w-0.5 h-7 bg-[#E4E8F1]">
                <div className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.75 h-1.75 rounded-full bg-[#E4E8F1]" />
              </div>

              {/* Child Node (Subseries) */}
              <div className="w-full max-w-sm border-1.5 border-[#E4E8F1] rounded-2xl p-3.5 md:p-4 flex items-center justify-between bg-[#FCFCFE]">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white border border-dashed border-[#E4E8F1] text-[#8891A3] flex items-center justify-center shrink-0">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                      Subseries
                    </div>
                    <div className="text-xs text-[#8891A3]">
                      {subseriesTotal === 0 ? 'Sin registros aún' : 'Subnivel clasificatorio'}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-extrabold text-[#8891A3] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
                    {subseriesTotal}
                  </div>
                  <div className="text-[10.5px] font-semibold text-[#8891A3] mt-0.5">
                    {subseriesActivas} activa{subseriesActivas === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              {/* Empty / Info Note */}
              <div className="text-xs text-[#8891A3] text-center mt-3.5 max-w-xs px-3.5 py-2 bg-[#EEF1F7]/70 rounded-lg">
                {subseriesTotal === 0
                  ? 'Esta serie todavía no tiene subseries configuradas.'
                  : 'Catálogo clasificado en series y subseries activas.'}
              </div>
            </div>
          </div>
        </div>

        {/* Panel Derecho: Áreas Registradas (span 5) */}
        <div className="lg:col-span-5 bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-6 py-5 border-b border-[#E4E8F1]">
              <h2 className="text-base font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Áreas registradas
              </h2>
              <p className="text-xs text-[#8891A3] mt-1">Unidades organizacionales en el sistema</p>
            </div>

            <div className="p-6">
              <div className="flex items-baseline gap-2 mb-4">
                <span className="text-3xl font-extrabold text-[#B8791E]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                  {areasTotal}
                </span>
                <span className="text-xs text-[#8891A3] font-medium">áreas dadas de alta</span>
              </div>

              {/* Grid de Chips de Áreas */}
              <div className="grid grid-cols-5 gap-2">
                {areaChips.map((code) => (
                  <div
                    key={code}
                    className="aspect-square rounded-xl bg-[#FBF0DD] text-[#B8791E] flex items-center justify-center font-bold text-xs shadow-xs"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    {code}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* ── Callout / Info Banner ── */}
      <div className="bg-white border border-[#E4E8F1] border-l-4 border-l-[#3E57D6] rounded-xl p-4 md:p-5 flex items-start gap-3 shadow-xs">
        <svg className="text-[#3E57D6] shrink-0 mt-0.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4M12 8h.01" />
        </svg>
        <p className="text-xs md:text-13.5px text-[#4B5468] leading-relaxed">
          El catálogo documental (SIA) alimenta el registro de correspondencia.{' '}
          <b className="text-[#101828]">Mantén series y subseries actualizadas</b> para una clasificación correcta.
        </p>
      </div>

      {/* ── Accesos Rápidos ── */}
      <div>
        <div
          className="text-xs font-bold tracking-widest uppercase text-[#2E3FAE] mb-3"
          style={{ fontFamily: "'Manrope', sans-serif" }}
        >
          Accesos rápidos
        </div>
        <div className="max-w-xs">
          <Link
            to="/catalogo"
            className="group bg-white border border-[#E4E8F1] hover:border-[#3E57D6] rounded-2xl p-4.5 flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="w-10 h-10 rounded-xl bg-[#EAEDFB] text-[#3E57D6] flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <b className="text-sm font-bold text-[#101828] flex-1" style={{ fontFamily: "'Manrope', sans-serif" }}>
              Gestionar catálogo
            </b>
            <span className="text-[#8891A3] group-hover:text-[#3E57D6] font-bold text-sm transition-colors shrink-0">
              →
            </span>
          </Link>
        </div>
      </div>

    </div>
  )
}
