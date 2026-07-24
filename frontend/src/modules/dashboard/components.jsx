import { Link } from 'react-router-dom'

// Paletas de estados alineadas con los CHECK de la BD.
export const ESTADOS_ENTRADA = {
  REGISTRADA: { label: 'Registrada', bg: 'rgba(18,95,170,0.12)', color: '#125faa' },
  NOTIFICADA: { label: 'Notificada', bg: 'rgba(10,58,107,0.12)', color: '#0a3a6b' },
  RECOGIDA:   { label: 'Recogida',   bg: 'rgba(22,163,74,0.14)', color: '#15803d' },
  EN_TRAMITE: { label: 'En trámite', bg: 'rgba(202,138,4,0.16)', color: '#a16207' },
  CERRADA:    { label: 'Cerrada',    bg: 'rgba(100,116,139,0.14)', color: '#475569' },
}

export const ESTADOS_SALIDA = {
  PENDIENTE:      { label: 'Pendiente',      bg: 'rgba(18,95,170,0.12)', color: '#125faa' },
  EN_RUTA:        { label: 'En ruta',        bg: 'rgba(202,138,4,0.16)', color: '#a16207' },
  ENTREGADO:      { label: 'Entregado',      bg: 'rgba(22,163,74,0.14)', color: '#15803d' },
  ACUSE_RECIBIDO: { label: 'Acuse recibido', bg: 'rgba(79,70,229,0.14)', color: '#4f46e5' },
  CICLO_CERRADO:  { label: 'Ciclo cerrado',  bg: 'rgba(100,116,139,0.14)', color: '#475569' },
  NO_ENTREGADO:   { label: 'No entregado',   bg: 'rgba(220,38,38,0.12)', color: '#dc2626' },
}

/** Tarjeta KPI: icono + valor grande + etiqueta. */
export function KpiCard({ icon, label, value, sub, accent = '#125faa', bg = 'rgba(18,95,170,0.10)' }) {
  return (
    <div className="rounded-xl p-5 flex items-center gap-4"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
      <div className="flex items-center justify-center rounded-full shrink-0" style={{ width: 48, height: 48, backgroundColor: bg }}>
        <span className="material-symbols-outlined" style={{ fontSize: '24px', color: accent, fontVariationSettings: '"FILL" 1' }}>{icon}</span>
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-none" style={{ color: 'var(--color-on-surface)' }}>{value}</p>
        <p className="text-xs font-semibold mt-1.5" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</p>
        {sub && <p className="text-[11px] mt-0.5" style={{ color: 'var(--color-outline)' }}>{sub}</p>}
      </div>
    </div>
  )
}

/** Grid de conteos por estado (mapa sparse del backend; usa ?? 0). */
export function ResumenEstados({ titulo, total, porEstado, paleta }) {
  return (
    <div className="rounded-xl overflow-hidden"
      style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' }}>
      <div className="px-6 py-4 flex items-center justify-between"
        style={{ borderBottom: '2px solid var(--color-outline-variant)', backgroundColor: 'var(--color-surface-container-low)' }}>
        <h3 style={{ fontFamily: '"Fraunces", serif', fontSize: '18px', fontWeight: 600, color: 'var(--color-primary)' }}>{titulo}</h3>
        <span className="text-xs font-semibold px-3 py-1 rounded-full" style={{ backgroundColor: 'var(--color-primary-fixed)', color: 'var(--color-primary)' }}>
          {total} total
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 p-5">
        {Object.entries(paleta).map(([k, c]) => (
          <div key={k} className="rounded-lg p-3 flex flex-col" style={{ backgroundColor: c.bg }}>
            <span className="text-2xl font-bold leading-none" style={{ color: c.color }}>{porEstado?.[k] ?? 0}</span>
            <span className="text-[11px] font-semibold mt-1.5" style={{ color: c.color }}>{c.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/** Sección de accesos rápidos a módulos. */
export function AccesosRapidos({ items }) {
  return (
    <div>
      <h3 className="text-sm font-bold uppercase tracking-wider mb-3" style={{ color: 'var(--color-secondary)' }}>Accesos rápidos</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {items.map((it) => (
          <Link key={it.to} to={it.to}
            className="group flex items-center gap-3 p-4 rounded-xl transition-all duration-200 hover:shadow-md"
            style={{ backgroundColor: 'var(--color-surface-container-lowest)', border: '1px solid var(--color-outline-variant)' }}>
            <span className="flex items-center justify-center rounded-full shrink-0" style={{ width: 40, height: 40, backgroundColor: 'var(--color-primary-fixed)' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '20px', color: 'var(--color-primary)' }}>{it.icon}</span>
            </span>
            <span className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)' }}>{it.label}</span>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function LoadingState({ label = 'Cargando...' }) {
  return (
    <div className="flex items-center justify-center py-16 gap-3" style={{ color: 'var(--color-on-surface-variant)' }}>
      <div className="w-6 h-6 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
      <span className="text-sm">{label}</span>
    </div>
  )
}

export function ErrorState({ message }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm"
      style={{ backgroundColor: 'var(--color-error-container)', color: 'var(--color-on-error-container)' }}>
      <span className="material-symbols-outlined shrink-0" style={{ fontSize: '18px', color: 'var(--color-error)' }}>error</span>
      <p>{message}</p>
    </div>
  )
}
