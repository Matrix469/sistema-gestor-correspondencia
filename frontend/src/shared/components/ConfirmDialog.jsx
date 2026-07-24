import { useEffect } from 'react'

/**
 * Modal de confirmación reutilizable (Material Design 3).
 *
 * Props:
 *  - open: boolean                       → visible o no
 *  - title: string                       → título del diálogo
 *  - message: string | ReactNode         → cuerpo (admite <strong/> etc.)
 *  - confirmText / cancelText: string    → textos de los botones
 *  - variant: 'danger' | 'default'       → 'danger' pinta el botón de confirmar en rojo
 *  - icon: string                        → nombre del Material Symbol del cabezal
 *  - loading: boolean                    → deshabilita los botones (p.ej. durante el request)
 *  - onConfirm / onCancel: () => void    → callbacks
 *
 * Cierra con Escape o clic en el overlay (salvo que loading=true).
 */
export default function ConfirmDialog({
  open,
  title = 'Confirmar',
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'default',
  icon = 'help',
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => {
      if (e.key === 'Escape' && !loading) onCancel?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, loading, onCancel])

  if (!open) return null

  const danger = variant === 'danger'
  const confirmBg = danger ? '#ba1a1a' : 'var(--color-primary-container)'
  const confirmColor = danger ? '#ffffff' : 'var(--color-on-primary)'
  const iconBg = danger ? 'rgba(186,26,26,0.12)' : 'var(--color-primary-fixed)'
  const iconColor = danger ? '#ba1a1a' : 'var(--color-primary)'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(47,48,52,0.6)', backdropFilter: 'blur(4px)' }}
      onClick={() => { if (!loading) onCancel?.() }}
    >
      <div
        className="w-full max-w-sm rounded-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabezal */}
        <div className="px-6 pt-6 pb-4 flex flex-col items-center text-center">
          <span
            className="flex items-center justify-center rounded-full"
            style={{ width: 52, height: 52, backgroundColor: iconBg }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: '28px', color: iconColor, fontVariationSettings: '"FILL" 1' }}
            >
              {icon}
            </span>
          </span>
          <h3 className="text-base font-bold mt-3" style={{ color: 'var(--color-on-surface)' }}>
            {title}
          </h3>
          {message && (
            <p className="text-sm mt-1.5 leading-snug" style={{ color: 'var(--color-on-surface-variant)' }}>
              {message}
            </p>
          )}
        </div>

        {/* Acciones */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
            style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: confirmBg, color: confirmColor }}
          >
            {loading ? 'Procesando...' : confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}
