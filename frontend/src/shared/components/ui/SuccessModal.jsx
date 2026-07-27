import { QRCodeSVG } from 'qrcode.react'

/**
 * Modal de exito generico tras registrar un documento.
 * - folio: valor destacado (numero_control / folio).
 * - folioLabel: etiqueta sobre el folio.
 * - rows: array de { label, value, mono? } para el detalle.
 * - onPrint: si se provee, muestra el boton "Imprimir acuse".
 */
export default function SuccessModal({ folio, folioLabel = 'Folio asignado', rows = [], qrValue, onClose, onPrint }) {
  const fila = (label, value, mono = false) => (
    <div className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--color-surface-container-high)' }}>
      <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--color-on-surface-variant)' }}>{label}</span>
      <span className="text-sm font-semibold" style={{ color: 'var(--color-on-surface)', fontFamily: mono ? '"IBM Plex Mono", monospace' : 'inherit' }}>{value || 'S/D'}</span>
    </div>
  )
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(47,48,52,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-md mx-4 rounded-2xl overflow-hidden"
        style={{ backgroundColor: 'var(--color-surface-container-lowest)', boxShadow: '0 24px 60px rgba(0,0,0,0.25)' }}>
        <div className="px-6 py-6 text-center" style={{ background: 'linear-gradient(135deg, #16a34a, #27AE60)' }}>
          <span className="material-symbols-outlined text-white" style={{ fontSize: '48px', fontVariationSettings: '"FILL" 1' }}>
            check_circle
          </span>
          <h3 className="text-lg font-bold text-white mt-2">Registro exitoso</h3>
          <p className="text-sm text-white/80 mt-1">Documento registrado en el sistema</p>
        </div>
        <div className="px-6 py-6 flex flex-col gap-4">
          <div className="text-center">
            <p className="text-xs uppercase tracking-wider mb-1" style={{ color: 'var(--color-on-surface-variant)' }}>{folioLabel}</p>
            <div className="inline-block px-6 py-3 rounded-lg"
              style={{ backgroundColor: 'var(--color-primary-fixed)', border: '2px dashed var(--color-secondary)' }}>
              <span style={{ fontFamily: '"IBM Plex Mono", monospace', fontSize: '22px', fontWeight: 700, color: 'var(--color-primary)', letterSpacing: '0.05em' }}>
                {folio}
              </span>
            </div>
            {qrValue && (
              <div className="mt-3 inline-flex flex-col items-center gap-1">
                <div className="p-2 bg-white rounded-lg inline-block" style={{ border: '1px solid var(--color-outline-variant)' }}>
                  <QRCodeSVG value={qrValue} size={128} />
                </div>
                <span className="text-[11px]" style={{ color: 'var(--color-on-surface-variant)' }}>Escanea para consultar el estado</span>
              </div>
            )}
          </div>
          {rows.length > 0 && (
            <div className="px-1">
              {rows.map((r) => fila(r.label, r.value, r.mono))}
            </div>
          )}
          <p className="text-xs text-center" style={{ color: 'var(--color-on-surface-variant)' }}>
            Guarda este folio para dar seguimiento al documento.
          </p>
          <div className="flex gap-3 w-full mt-1">
            <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-colors"
              style={{ border: '1px solid var(--color-outline-variant)', color: 'var(--color-on-surface)' }}
              onClick={onClose}>
              Cerrar
            </button>
            {onPrint && (
              <button className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--color-primary-container)' }}
                onClick={() => { onPrint(); onClose() }}>
                <span className="material-symbols-outlined" style={{ fontSize: '16px' }}>print</span>
                Imprimir acuse
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
