import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import apiClient from '../../shared/services/apiClient'
import { useAuth } from '../../shared/hooks/useAuth'
import { LoadingState, ErrorState } from './components'

const ROLES_INFO = [
  { code: 'R1', name: 'Administrador', color: '#2A3AA8' },
  { code: 'R2', name: 'Coordinador', color: '#3F5AC4' },
  { code: 'R3', name: 'Supervisor UC', color: '#5F7DDB' },
  { code: 'R4', name: 'Personal UC', color: '#8FA3E8' },
  { code: 'R5', name: 'Personal de Área', color: '#C3CFF3' },
]

/** HU06 — Dashboard del Administrador (R1): resumen de usuarios por estado y por rol. */
export default function DashboardAdmin() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiClient.get('/users/resumen')
      .then(({ data }) => { if (alive) setData(data) })
      .catch((err) => { if (alive) setError(err?.response?.data?.message || 'No se pudo cargar el resumen de usuarios.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  if (loading) return <LoadingState label="Cargando métricas de usuarios..." />
  if (error) return <ErrorState message={error} />
  if (!data) return null

  const total = data.total || 0
  const activos = data.porEstado?.ACTIVE ?? 0
  const bloqueados = data.porEstado?.BLOCKED ?? 0
  const inactivos = data.porEstado?.INACTIVE ?? 0

  // Cálculo de grados para el donut ring con conic-gradient
  const getDeg = (val) => (total > 0 ? Math.round((val / total) * 360) : 0)

  const initial = user?.nombreCompleto
    ? user.nombreCompleto.charAt(0).toUpperCase()
    : (user?.username?.charAt(0).toUpperCase() || 'A')

  return (
    <div className="flex flex-col gap-6" style={{ fontFamily: "'Inter', sans-serif" }}>
      
      {/* ── Encabezado principal del Dashboard Admin ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div
            className="w-11.5 h-11.5 rounded-xl text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-sm"
            style={{ backgroundColor: '#2A3AA8', fontFamily: "'Sora', sans-serif" }}
          >
            {initial}
          </div>
          <div>
            <h1
              className="text-xl md:text-22px font-bold text-[#10182B] leading-snug"
              style={{ fontFamily: "'Sora', sans-serif" }}
            >
              Hola, {user?.nombreCompleto?.split(' ')[0] || user?.username || 'Admin'}
            </h1>
            <p className="text-xs md:text-13px text-[#8890A3] mt-0.5">
              Panel de control · Administración de usuarios
            </p>
          </div>
        </div>

        <div
          className="px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase shrink-0 w-fit"
          style={{ backgroundColor: '#E7E9FB', color: '#2A3AA8', fontFamily: "'IBM Plex Mono', monospace" }}
        >
          Nivel de acceso · Administrador
        </div>
      </div>

      {/* ── Tarjetas de Métricas con Donut Rings (4 columnas) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl p-5 flex items-center gap-4 shadow-xs">
          <div
            className="relative w-13 h-13 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#2A3AA8 ${getDeg(total)}deg, #EAECF1 0deg)` }}
          >
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#10182B] leading-none" style={{ fontFamily: "'Sora', sans-serif" }}>
              {total}
            </div>
            <div className="text-xs text-[#8890A3] mt-1 font-medium">Usuarios totales</div>
          </div>
        </div>

        {/* Activos */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl p-5 flex items-center gap-4 shadow-xs">
          <div
            className="relative w-13 h-13 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#1E9E63 ${getDeg(activos)}deg, #EAECF1 0deg)` }}
          >
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#10182B] leading-none" style={{ fontFamily: "'Sora', sans-serif" }}>
              {activos}
            </div>
            <div className="text-xs text-[#8890A3] mt-1 font-medium">Activos</div>
          </div>
        </div>

        {/* Bloqueados */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl p-5 flex items-center gap-4 shadow-xs">
          <div
            className="relative w-13 h-13 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#D6483F ${getDeg(bloqueados)}deg, #EAECF1 0deg)` }}
          >
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#10182B] leading-none" style={{ fontFamily: "'Sora', sans-serif" }}>
              {bloqueados}
            </div>
            <div className="text-xs text-[#8890A3] mt-1 font-medium">Bloqueados</div>
          </div>
        </div>

        {/* Inactivos */}
        <div className="bg-white border border-[#E4E8F1] rounded-2xl p-5 flex items-center gap-4 shadow-xs">
          <div
            className="relative w-13 h-13 rounded-full flex items-center justify-center shrink-0"
            style={{ background: `conic-gradient(#6B7488 ${getDeg(inactivos)}deg, #EAECF1 0deg)` }}
          >
            <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#10182B] leading-none" style={{ fontFamily: "'Sora', sans-serif" }}>
              {inactivos}
            </div>
            <div className="text-xs text-[#8890A3] mt-1 font-medium">Inactivos</div>
          </div>
        </div>
      </div>

      {/* ── Panel: Distribución por rol ── */}
      <div className="bg-white border border-[#E4E8F1] rounded-2xl overflow-hidden shadow-xs">
        <div className="px-6 py-5 border-b border-[#E4E8F1] flex justify-between items-end">
          <div>
            <h2 className="text-base md:text-17px font-bold text-[#10182B]" style={{ fontFamily: "'Sora', sans-serif" }}>
              Distribución por rol
            </h2>
            <p className="text-xs text-[#8890A3] mt-1">Asignaciones de roles vigentes en el sistema</p>
          </div>
          <div
            className="text-[10.5px] font-semibold text-[#8890A3] uppercase tracking-widest hidden sm:block"
            style={{ fontFamily: "'IBM Plex Mono', monospace" }}
          >
            Nivel de autorización →
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 p-5 md:p-6">
          {ROLES_INFO.map((r) => {
            const count = data.porRol?.[r.code] ?? 0
            const pct = total > 0 ? Math.round((count / total) * 100) : 0
            return (
              <div key={r.code} className="border border-[#E4E8F1] rounded-xl overflow-hidden bg-[#FCFCFE] flex flex-col">
                <div className="h-1.25 w-full" style={{ backgroundColor: r.color }} />
                <div className="p-4 flex flex-col flex-1">
                  <div
                    className="flex justify-between items-center text-xs font-semibold text-[#8890A3] mb-2.5"
                    style={{ fontFamily: "'IBM Plex Mono', monospace" }}
                  >
                    <span>{r.code}</span>
                    <span>{pct}%</span>
                  </div>
                  <div className="text-26px font-extrabold text-[#10182B] leading-none" style={{ fontFamily: "'Sora', sans-serif" }}>
                    {count}
                  </div>
                  <div className="text-xs text-[#4B5468] font-medium mt-1">
                    {r.name}
                  </div>
                  <div className="h-1 bg-[#EAECF1] rounded-full mt-3 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: r.color }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* ── Accesos Rápidos ── */}
      <div>
        <div
          className="text-xs font-bold tracking-widest uppercase text-[#2E6FEE] mb-3"
          style={{ fontFamily: "'Sora', sans-serif" }}
        >
          Accesos rápidos
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/usuarios"
            className="group bg-white border border-[#E4E8F1] hover:border-[#2E6FEE] rounded-2xl p-5 flex items-center gap-3.5 transition-all duration-200 hover:shadow-md"
          >
            <div className="w-10.5 h-10.5 rounded-xl bg-[#E7EFFE] text-[#2E6FEE] flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <b
                className="text-sm font-bold text-[#10182B] block group-hover:text-[#2E6FEE] transition-colors"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                Gestionar usuarios
              </b>
              <span className="text-xs text-[#8890A3] block">Altas, bajas y permisos</span>
            </div>
            <span className="text-[#8890A3] group-hover:text-[#2E6FEE] font-bold text-base transition-colors shrink-0">
              →
            </span>
          </Link>

          <Link
            to="/catalogo"
            className="group bg-white border border-[#E4E8F1] hover:border-[#2E6FEE] rounded-2xl p-5 flex items-center gap-3.5 transition-all duration-200 hover:shadow-md"
          >
            <div className="w-10.5 h-10.5 rounded-xl bg-[#E7EFFE] text-[#2E6FEE] flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
              </svg>
            </div>
            <div className="min-w-0 flex-1">
              <b
                className="text-sm font-bold text-[#10182B] block group-hover:text-[#2E6FEE] transition-colors"
                style={{ fontFamily: "'Sora', sans-serif" }}
              >
                Catálogos
              </b>
              <span className="text-xs text-[#8890A3] block">Configuración de datos maestros</span>
            </div>
            <span className="text-[#8890A3] group-hover:text-[#2E6FEE] font-bold text-base transition-colors shrink-0">
              →
            </span>
          </Link>
        </div>
      </div>

    </div>
  )
}
