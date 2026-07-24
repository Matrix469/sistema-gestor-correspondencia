/** Switch (toggle) accesible, con color de acento configurable. */
export default function Switch({ checked, onChange, accent = 'var(--color-primary)' }) {
  return (
    <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className="relative inline-flex shrink-0 items-center cursor-pointer rounded-full transition-colors duration-200"
      style={{
        width: 42, height: 24,
        backgroundColor: checked ? accent : 'var(--color-surface-container-highest)',
        border: `1px solid ${checked ? accent : 'var(--color-outline-variant)'}`,
      }}>
      <span className="rounded-full bg-white"
        style={{
          width: 18, height: 18, margin: 2,
          transform: checked ? 'translateX(18px)' : 'translateX(0)',
          transition: 'transform 0.2s ease',
          boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
        }} />
    </button>
  )
}
