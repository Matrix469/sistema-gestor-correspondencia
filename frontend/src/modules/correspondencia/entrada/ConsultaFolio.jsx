import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import apiClient from '../../../shared/services/apiClient'

const ESTADO_LABEL = {
  REGISTRADA: 'Registrada',
  NOTIFICADA: 'Notificada al área',
  RECOGIDA: 'Recogida por el área',
  EN_TRAMITE: 'En trámite',
  CERRADA: 'Cerrada',
}

/** HU08 — Consulta ciudadana del estado de un documento por folio (acceso público vía QR). */
export default function ConsultaFolio() {
  const { folio } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    apiClient.get(`/publico/consulta/${folio}`)
      .then(({ data }) => { if (alive) setData(data) })
      .catch(() => { if (alive) setError('No se encontró ningún documento con ese folio.') })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [folio])

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between"
      style={{ background: 'linear-gradient(160deg, #f9f9fe 0%, #e8e8ec 55%, #d4e3ff 100%)', color: 'var(--color-on-surface)' }}
    >
      <div className="w-full h-1" style={{ background: 'linear-gradient(90deg, #002449 0%, #125faa 50%, #72adfe 100%)' }} />

      <main className="flex-grow flex items-center justify-center w-full px-4 py-10">
        <div
          className="w-full max-w-md flex flex-col"
          style={{ backgroundColor: 'var(--color-surface-container-lowest)', borderRadius: '12px', border: '1px solid var(--color-outline-variant)', boxShadow: '0 2px 8px rgba(0,36,73,0.07), 0 12px 40px rgba(0,36,73,0.09)', overflow: 'hidden' }}
        >
          {/* Cabecera */}
          <div className="flex flex-col items-center gap-4 px-8 py-7" style={{ background: 'linear-gradient(180deg, #002449 0%, #0a3a6b 100%)', color: '#ffffff' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '32px', fontVariationSettings: '"FILL" 1', color: '#ffffff' }}>qr_code_scanner</span>
            </div>
            <div className="text-center">
              <h1 className="text-lg font-bold leading-snug">Consulta de Documento</h1>
              <p className="text-xs mt-1" style={{ color: '#a5c8ff' }}>Seguimiento ciudadano</p>
            </div>
          </div>

          <div className="px-8 py-8 flex flex-col gap-4">
            {loading ? (
              <div className="flex items-center justify-center py-8 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
                <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
                <span className="text-sm">Consultando…</span>
              </div>
            ) : error ? (
              <div className="flex flex-col items-center text-center gap-2 py-6">
                <span className="material-symbols-outlined" style={{ fontSize: '40px', color: 'var(--color-error)' }}>search_off</span>
                <p className="text-sm" style={{ color: 'var(--color-on-surface-variant)' }}>{error}</p>
              </div>
            ) : data ? (
              <div className="flex flex-col gap-1">
                <div className="text-center pb-3 mb-1" style={{ borderBottom: '1px solid var(--color-surface-container-high)' }}>
                  <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>Folio</p>
                  <p style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '20px', fontWeight: 700, color: 'var(--color-primary)' }}>{data.folio}</p>
                </div>
                <Fila label="Tipo" value={data.tipoDocumento} />
                <Fila label="Estado" value={ESTADO_LABEL[data.estado] || data.estado} />
                <Fila label="Área destinataria" value={data.areaDestinatariaNombre} />
                <Fila label="Recibido" value={data.fechaRecepcion ? new Date(data.fechaRecepcion).toLocaleString('es-MX') : '—'} />
              </div>
            ) : null}

            <div className="text-center pt-2">
              <Link to="/login" className="text-xs font-medium hover:underline" style={{ color: 'var(--color-secondary)' }}>Ir al inicio de sesión</Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="w-full py-5 px-6 text-center text-xs" style={{ color: 'var(--color-on-surface-variant)', borderTop: '1px solid var(--color-outline-variant)', backgroundColor: 'rgba(255,255,255,0.7)' }}>
        © 2025 Sistema Gestor de Correspondencia — INFODF
      </footer>
    </div>
  )
}

function Fila({ label, value }) {
  return (
    <div className="flex items-center justify-between py-1.5">
      <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span className="text-sm font-semibold text-right" style={{ color: 'var(--color-on-surface)' }}>{value || '—'}</span>
    </div>
  )
}
