/** Badge compacto con icono opcional. */
export default function Pill({ icon, label, bg, color, solid = false }) {
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full"
      style={{ backgroundColor: bg, color, fontSize: '11px', fontWeight: 700, letterSpacing: '0.03em', whiteSpace: 'nowrap' }}>
      {icon && <span className="material-symbols-outlined" style={{ fontSize: '12px', fontVariationSettings: solid ? '"FILL" 1' : '"FILL" 0' }}>{icon}</span>}
      {label}
    </span>
  )
}
