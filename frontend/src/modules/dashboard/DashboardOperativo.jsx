import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../../shared/services/apiClient'
import { useAuth } from '../../shared/hooks/useAuth'
import { LoadingState, ErrorState } from './components'

const ENTRADA_STOPS = [
  { key: 'REGISTRADA', label: 'Registrada', color: '#6E86E8' },
  { key: 'NOTIFICADA', label: 'Notificada', color: '#3E57D6' },
  { key: 'RECOGIDA', label: 'Recogida', color: '#2E3FAE' },
  { key: 'EN_TRAMITE', label: 'En trámite', color: '#1E9E63' },
  { key: 'CERRADA', label: 'Cerrada', color: '#8891A3' },
]

const SALIDA_STOPS = [
  { key: 'PENDIENTE', label: 'Pendiente', color: '#6E86E8' },
  { key: 'EN_RUTA', label: 'En ruta', color: '#3E57D6' },
  { key: 'ENTREGADO', label: 'Entregado', color: '#2E3FAE' },
  { key: 'ACUSE_RECIBIDO', label: 'Acuse recibido', color: '#1E9E63' },
  { key: 'CICLO_CERRADO', label: 'Ciclo cerrado', color: '#8891A3' },
]

/** HU06 — Dashboard operativo de la Unidad de Correspondencia (R3 Supervisor / R4 Personal). */
export default function DashboardOperativo({ rol = 'R4' }) {
  const { user } = useAuth()
  const [entrada, setEntrada] = useState(null)
  const [salida, setSalida] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError('')
    Promise.allSettled([
      apiClient.get('/correspondencia/entrada/resumen'),
      apiClient.get('/correspondencia/salida/resumen'),
    ]).then(([e, s]) => {
      if (!alive) return
      if (e.status === 'fulfilled') setEntrada(e.value.data)
      if (s.status === 'fulfilled') setSalida(s.value.data)
      const fallida = e.status === 'rejected' ? e.reason : s.status === 'rejected' ? s.reason : null
      if (fallida) {
        const status = fallida?.response?.status
        setError(status === 403
          ? 'Tu rol no tiene permiso para ver estos resúmenes.'
          : (fallida?.response?.data?.message || 'No se pudo cargar el panel operativo.'))
      }
      setLoading(false)
    })
    return () => { alive = false }
  }, [rol])

  if (loading) return <LoadingState label="Cargando panel operativo..." />
  if (error) return <ErrorState message={error} />

  const porRegistrar = entrada?.porEstado?.REGISTRADA ?? 0
  const notificadas = entrada?.porEstado?.NOTIFICADA ?? 0
  const enviosPendientes = salida?.porEstado?.PENDIENTE ?? 0
  const enRuta = salida?.porEstado?.EN_RUTA ?? 0
  const noEntregados = salida?.porEstado?.NO_ENTREGADO ?? 0

  const roleTitle = rol === 'R3' ? 'Supervisor UC' : 'Personal UC'

  const accesos = rol === 'R3'
    ? [
        { to: '/entrada', label: 'Entrada', iconPath: 'rect' },
        { to: '/salida', label: 'Salida', iconPath: 'send' },
      ]
    : [
        { to: '/entrada', label: 'Entrada', iconPath: 'rect' },
        { to: '/salida', label: 'Salida', iconPath: 'send' },
        { to: '/acuse', label: 'Acuses', iconPath: 'check' },
        { to: '/devolucion', label: 'Devoluciones', iconPath: 'return' },
      ]

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "'Inter', sans-serif" }}>

      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-22px font-extrabold text-[#101828] leading-snug" style={{ fontFamily: "'Manrope', sans-serif" }}>
            Hola, {user?.nombreCompleto?.split(' ')[0] || user?.username || 'Usuario'}
          </h1>
          <p className="text-xs md:text-13px text-[#8891A3] mt-0.5 font-medium">
            Panel de control · {roleTitle}
          </p>
        </div>
        <div
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase shrink-0 w-fit"
          style={{ backgroundColor: '#EAEDFB', color: '#2E3FAE', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          {roleTitle}
        </div>
      </div>

      {/* ── Stats (Editorial style: 4 tarjetas con acento en el borde inferior) ── */}
      <div className="bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E4E8F1] shadow-xs">
        {/* Por registrar */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3 7 9 6 9-6" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {porRegistrar}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Por registrar</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#6E86E8]" />
        </div>

        {/* Notificadas */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {notificadas}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Notificadas</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#B8791E]" />
        </div>

        {/* Envíos pendientes */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M22 2 11 13" />
            <path d="M22 2 15 22l-4-9-9-4z" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {enviosPendientes}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">Envíos pendientes</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#8891A3]" />
        </div>

        {/* En ruta */}
        <div className="relative p-5 md:p-6 flex flex-col justify-between min-h-[110px]">
          <svg className="text-[#8891A3] mb-3" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="1" y="3" width="15" height="13" rx="1" />
            <path d="M16 8h4l3 3v5h-7z" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
          <div>
            <div className="text-28px font-extrabold text-[#101828] leading-none" style={{ fontFamily: "'Manrope', sans-serif" }}>
              {enRuta}
            </div>
            <div className="text-xs font-medium text-[#8891A3] mt-1">En ruta</div>
          </div>
          <div className="absolute left-0 bottom-0 h-0.75 w-full bg-[#1E9E63]" />
        </div>
      </div>

      {/* ── Flow Panels: Correspondencia de Entrada y Salida ── */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

        {/* Panel Entrada */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-6 py-5 flex items-center justify-between border-b border-[#E4E8F1]">
              <h2 className="text-base font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Correspondencia de entrada
              </h2>
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: '#EAEDFB', color: '#2E3FAE', fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {entrada?.total ?? 0} total
              </span>
            </div>

            {/* Stops Row con diseño formal y creativo para los nodos de conteo */}
            <div className="relative flex justify-between items-start px-6 pt-9 pb-6 overflow-x-auto">
              {/* Línea conector horizontal */}
              <div className="absolute top-15 left-10 right-10 h-0.5 bg-[#EEF1F7] -z-0" />

              {ENTRADA_STOPS.map((stop) => {
                const count = entrada?.porEstado?.[stop.key] ?? 0
                const active = count > 0
                return (
                  <div key={stop.key} className="relative z-10 flex flex-col items-center gap-2.5 flex-1 min-w-[65px]">
                    {/* Anillo de nodo creativo y formal */}
                    <div
                      className={`rounded-full flex items-center justify-center transition-all duration-200 ${
                        active
                          ? 'shadow-md border-2 border-white ring-4 ring-[#2E3FAE]/15 scale-105'
                          : 'border-2 border-[#E4E8F1] bg-white text-[#8891A3]'
                      }`}
                      style={{
                        width: active ? (count >= 2 ? 56 : 48) : 42,
                        height: active ? (count >= 2 ? 56 : 48) : 42,
                        background: active
                          ? `linear-gradient(135deg, ${stop.color}, #125faa)`
                          : '#FFFFFF',
                        color: active ? '#FFFFFF' : '#8891A3',
                        fontFamily: "'Manrope', sans-serif",
                        fontWeight: 800,
                        fontSize: active ? (count >= 2 ? '19px' : '16px') : '14px',
                      }}
                    >
                      {count}
                    </div>

                    <span className="text-xs text-[#4B5468] font-semibold text-center leading-tight">
                      {stop.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Panel Salida */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between">
          <div>
            <div className="px-6 py-5 flex items-center justify-between border-b border-[#E4E8F1]">
              <h2 className="text-base font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Correspondencia de salida
              </h2>
              <span
                className="px-3 py-1 rounded-full text-xs font-semibold"
                style={{ backgroundColor: '#EAEDFB', color: '#2E3FAE', fontFamily: "'IBM Plex Mono', monospace" }}
              >
                {salida?.total ?? 0} total
              </span>
            </div>

            {/* Stops Row */}
            <div className="relative flex justify-between items-start px-6 pt-9 pb-6 overflow-x-auto">
              <div className="absolute top-15 left-10 right-10 h-0.5 bg-[#EEF1F7] -z-0" />

              {SALIDA_STOPS.map((stop) => {
                const count = salida?.porEstado?.[stop.key] ?? 0
                const active = count > 0
                return (
                  <div key={stop.key} className="relative z-10 flex flex-col items-center gap-2.5 flex-1 min-w-[65px]">
                    <div
                      className={`rounded-full flex items-center justify-center transition-all duration-200 ${
                        active
                          ? 'shadow-md border-2 border-white ring-4 ring-[#2E3FAE]/15 scale-105'
                          : 'border-2 border-[#E4E8F1] bg-white text-[#8891A3]'
                      }`}
                      style={{
                        width: active ? (count >= 2 ? 56 : 48) : 42,
                        height: active ? (count >= 2 ? 56 : 48) : 42,
                        background: active
                          ? `linear-gradient(135deg, ${stop.color}, #125faa)`
                          : '#FFFFFF',
                        color: active ? '#FFFFFF' : '#8891A3',
                        fontFamily: "'Manrope', sans-serif",
                        fontWeight: 800,
                        fontSize: active ? (count >= 2 ? '19px' : '16px') : '14px',
                      }}
                    >
                      {count}
                    </div>

                    <span className="text-xs text-[#4B5468] font-semibold text-center leading-tight">
                      {stop.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Excepciones del ciclo */}
          <div className="mx-6 mb-5 pt-3.5 border-t border-dashed border-[#E4E8F1]">
            <div
              className="text-[10px] font-semibold tracking-widest uppercase text-[#8891A3] mb-2"
              style={{ fontFamily: "'IBM Plex Mono', monospace" }}
            >
              Excepciones del ciclo
            </div>
            <div className="inline-flex items-center gap-2.5 bg-[#FCEAE8] text-[#D6483F] rounded-xl px-3.5 py-2 text-xs font-semibold">
              <span className="text-base font-extrabold" style={{ fontFamily: "'Manrope', sans-serif" }}>
                {noEntregados}
              </span>
              <span>No entregado</span>
            </div>
          </div>
        </div>

      </div>

      {/* ── Accesos Rápidos (Grid de 4 o 2 columnas) ── */}
      <div>
        <div
          className="text-xs font-bold tracking-widest uppercase text-[#2E3FAE] mb-3"
          style={{ fontFamily: "'Manrope', sans-serif" }}
        >
          Accesos rápidos
        </div>
        <div className={`grid grid-cols-1 sm:grid-cols-2 ${rol === 'R3' ? 'lg:grid-cols-2' : 'lg:grid-cols-4'} gap-3.5`}>
          {accesos.map((ac) => (
            <Link
              key={ac.to}
              to={ac.to}
              className="group bg-white border border-[#E4E8F1] hover:border-[#3E57D6] rounded-xl p-4.5 flex flex-col gap-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center justify-between w-full">
                <div className="text-[#3E57D6]">
                  {ac.iconPath === 'rect' && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="m3 7 9 6 9-6" />
                    </svg>
                  )}
                  {ac.iconPath === 'send' && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M22 2 11 13" />
                      <path d="M22 2 15 22l-4-9-9-4z" />
                    </svg>
                  )}
                  {ac.iconPath === 'check' && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M9 11l3 3L22 4" />
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                    </svg>
                  )}
                  {ac.iconPath === 'return' && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M3 12a9 9 0 1 0 9-9" />
                      <path d="M3 4v5h5" />
                    </svg>
                  )}
                </div>
                <span className="text-[#8891A3] group-hover:text-[#3E57D6] font-bold text-sm transition-colors">
                  →
                </span>
              </div>
              <b className="text-sm font-bold text-[#101828]" style={{ fontFamily: "'Manrope', sans-serif" }}>
                {ac.label}
              </b>
            </Link>
          ))}
        </div>
      </div>

    </div>
  )
}
