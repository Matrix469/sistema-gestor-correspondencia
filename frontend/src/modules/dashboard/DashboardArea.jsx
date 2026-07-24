import { useEffect, useState } from 'react'
import apiClient from '../../shared/services/apiClient'
import { KpiCard, ResumenEstados, AccesosRapidos, LoadingState, ErrorState, ESTADOS_ENTRADA, ESTADOS_SALIDA } from './components'

/** HU06 — Dashboard del Personal de Área (R5): correspondencia de sus áreas (entrada + salida). */
export default function DashboardArea() {
  const [entrada, setEntrada] = useState(null)
  const [salida, setSalida] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    Promise.allSettled([
      apiClient.get('/correspondencia/entrada/mi-resumen'),
      apiClient.get('/correspondencia/salida/mi-resumen'),
    ]).then(([e, s]) => {
      if (!alive) return
      if (e.status === 'fulfilled') setEntrada(e.value.data)
      if (s.status === 'fulfilled') setSalida(s.value.data)
      const fallida = e.status === 'rejected' ? e.reason : s.status === 'rejected' ? s.reason : null
      if (fallida) {
        const status = fallida?.response?.status
        setError(status === 403
          ? 'Tu rol no tiene permiso para ver estos resúmenes.'
          : (fallida?.response?.data?.message || 'No se pudo cargar tu panel.'))
      }
      setLoading(false)
    })
    return () => { alive = false }
  }, [])

  if (loading) return <LoadingState label="Cargando tu panel..." />
  if (error) return <ErrorState message={error} />

  const pendientesRecoger = entrada?.porEstado?.NOTIFICADA ?? 0
  const recogidos = entrada?.porEstado?.RECOGIDA ?? 0

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <KpiCard icon="mark_email_unread" label="Pendientes de recoger" value={pendientesRecoger} sub="Notificadas a tus áreas" accent="#0a3a6b" bg="rgba(10,58,107,0.12)" />
        <KpiCard icon="inbox" label="Recogidos" value={recogidos} accent="#15803d" bg="rgba(22,163,74,0.14)" />
        <KpiCard icon="send" label="Mis envíos de salida" value={salida?.total ?? 0} accent="#125faa" bg="rgba(18,95,170,0.12)" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <ResumenEstados titulo="Entrada de mis áreas" total={entrada?.total ?? 0} porEstado={entrada?.porEstado} paleta={ESTADOS_ENTRADA} />
        <ResumenEstados titulo="Salida de mis áreas" total={salida?.total ?? 0} porEstado={salida?.porEstado} paleta={ESTADOS_SALIDA} />
      </div>

      <AccesosRapidos items={[
        { to: '/mi-bandeja', icon: 'mark_email_unread', label: 'Mi Bandeja' },
        { to: '/salida', icon: 'send', label: 'Nueva salida' },
      ]} />
    </div>
  )
}
