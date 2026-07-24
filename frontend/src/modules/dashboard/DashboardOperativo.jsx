import { useEffect, useState } from 'react'
import apiClient from '../../shared/services/apiClient'
import { KpiCard, ResumenEstados, AccesosRapidos, LoadingState, ErrorState, ESTADOS_ENTRADA, ESTADOS_SALIDA } from './components'

// KPIs destacados según el rol operativo.
const KPIS_POR_ROL = {
  R3: [
    { key: 'entradaTotal', icon: 'inbox', label: 'Volumen de entrada', accent: '#0a3a6b', bg: 'rgba(10,58,107,0.10)' },
    { key: 'salidaTotal', icon: 'send', label: 'Volumen de salida', accent: '#125faa', bg: 'rgba(18,95,170,0.12)' },
    { key: 'acuses', icon: 'assignment_turned_in', label: 'Acuses pendientes', accent: '#4f46e5', bg: 'rgba(79,70,229,0.14)' },
    { key: 'enRuta', icon: 'local_shipping', label: 'En ruta', accent: '#a16207', bg: 'rgba(202,138,4,0.16)' },
  ],
  R4: [
    { key: 'porRegistrar', icon: 'mark_email_unread', label: 'Por registrar', accent: '#125faa', bg: 'rgba(18,95,170,0.12)' },
    { key: 'notificadas', icon: 'campaign', label: 'Notificadas', accent: '#0a3a6b', bg: 'rgba(10,58,107,0.12)' },
    { key: 'enviosPendientes', icon: 'send', label: 'Envíos pendientes', accent: '#a16207', bg: 'rgba(202,138,4,0.16)' },
    { key: 'enRuta', icon: 'local_shipping', label: 'En ruta', accent: '#15803d', bg: 'rgba(22,163,74,0.14)' },
  ],
}

/** HU06 — Dashboard operativo de la Unidad de Correspondencia (R3 Supervisor / R4 Personal). */
export default function DashboardOperativo({ rol = 'R4' }) {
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

  const valores = {
    entradaTotal: entrada?.total ?? 0,
    salidaTotal: salida?.total ?? 0,
    acuses: salida?.porEstado?.ACUSE_RECIBIDO ?? 0,
    enRuta: salida?.porEstado?.EN_RUTA ?? 0,
    porRegistrar: entrada?.porEstado?.REGISTRADA ?? 0,
    notificadas: entrada?.porEstado?.NOTIFICADA ?? 0,
    enviosPendientes: salida?.porEstado?.PENDIENTE ?? 0,
  }
  const kpis = KPIS_POR_ROL[rol] || KPIS_POR_ROL.R4
  const accesos = rol === 'R3'
    ? [{ to: '/entrada', icon: 'inbox', label: 'Entrada' }, { to: '/salida', icon: 'send', label: 'Salida' }]
    : [
        { to: '/entrada', icon: 'inbox', label: 'Entrada' },
        { to: '/salida', icon: 'send', label: 'Salida' },
        { to: '/acuse', icon: 'assignment_turned_in', label: 'Acuses' },
        { to: '/devolucion', icon: 'assignment_return', label: 'Devoluciones' },
      ]

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <KpiCard key={k.key} icon={k.icon} label={k.label} value={valores[k.key]} accent={k.accent} bg={k.bg} />
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ResumenEstados titulo="Correspondencia de Entrada" total={entrada?.total ?? 0} porEstado={entrada?.porEstado} paleta={ESTADOS_ENTRADA} />
        <ResumenEstados titulo="Correspondencia de Salida" total={salida?.total ?? 0} porEstado={salida?.porEstado} paleta={ESTADOS_SALIDA} />
      </div>

      <AccesosRapidos items={accesos} />
    </div>
  )
}
