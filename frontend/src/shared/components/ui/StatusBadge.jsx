import Pill from './Pill'

/**
 * Estado del documento (config-driven) + indicadores adicionales (urgente, confidencial, etc.).
 * - estadosMap: mapa { ESTADO: { label, bg, color, dot } } que provee cada modulo.
 * - indicadores: array de { icon, label, bg, color } para pills secundarias.
 */
export default function StatusBadge({ estado, estadosMap, indicadores = [] }) {
  const map = estadosMap || {}
  const e = map[estado] || {
    label: estado || 'S/D',
    bg: 'var(--color-surface-container-high)',
    color: 'var(--color-on-surface-variant)',
    dot: 'var(--color-outline)',
  }
  return (
    <div className="inline-flex flex-wrap items-center gap-1">
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full"
        style={{ backgroundColor: e.bg, color: e.color, fontSize: '11px', fontWeight: 600, letterSpacing: '0.03em' }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: e.dot }} />
        {e.label}
      </span>
      {indicadores.map((ind) => (
        <Pill key={ind.label} icon={ind.icon} label={ind.label} bg={ind.bg} color={ind.color} solid />
      ))}
    </div>
  )
}
