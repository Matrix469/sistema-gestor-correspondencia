/** HU09-HU10 — Correspondencia de Salida y Gestión de Rutas (próximo sprint) */
export default function SalidaPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--color-primary)' }}>
          Correspondencia de Salida
        </h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--color-on-surface-variant)' }}>
          Registro y envío de correspondencia hacia destinatarios externos.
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
            send
          </span>
        </div>
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--color-on-surface)' }}>
            Módulo en Desarrollo
          </h3>
          <p className="text-sm mt-1 max-w-sm" style={{ color: 'var(--color-on-surface-variant)' }}>
            El módulo de Correspondencia de Salida (HU09), Gestión de Rutas y Envíos (HU10) estará disponible en el próximo sprint.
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
