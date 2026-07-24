/** HU13 — Acuses de Recibo con QR (próximo sprint) */
export default function AcusePage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
          Acuses de Recibo
        </h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
          Generación y consulta de acuses de correspondencia con código QR de verificación.
        </p>
      </div>

      <div className="rounded-xl p-10 flex flex-col items-center justify-center gap-5 text-center"
        style={{
          backgroundColor: 'var(--color-surface-container-lowest)',
          border: '2px dashed var(--color-outline-variant)',
          minHeight: '360px'
        }}>
        <div className="w-16 h-16 rounded-full flex items-center justify-center"
          style={{ backgroundColor: 'var(--color-primary-fixed)' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '32px', color: 'var(--color-primary)', fontVariationSettings: '"FILL" 1' }}>
            assignment_turned_in
          </span>
        </div>
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            Módulo en Desarrollo
          </h3>
          <p className="text-sm mt-1 max-w-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            El módulo de Acuses de Recibo (HU13) con generación de QR y portal ciudadano estará disponible en el próximo sprint.
          </p>
        </div>
        <span className="text-xs px-3 py-1 rounded-full font-semibold"
          style={{ backgroundColor: 'var(--color-secondary-container)', color: 'var(--color-on-secondary-container)' }}>
          Sprint 2 — Logística
        </span>
      </div>
    </div>
  )
}
