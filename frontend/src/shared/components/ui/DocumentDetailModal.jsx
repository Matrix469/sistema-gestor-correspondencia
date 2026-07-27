import { QRCodeSVG } from 'qrcode.react'
import StatusBadge from './StatusBadge'

/**
 * Modal de Ficha Técnica Completa del Documento (Entrada o Salida).
 * Muestra el asunto completo en un panel destacado sin truncamiento,
 * junto con toda la información técnica, remisor, destinatario, QR y estado.
 */
export default function DocumentDetailModal({ item, estadosMap, indicadoresFn, onClose }) {
  if (!item) return null

  const folio = item.folio || item.numeroControl || 'SIN FOLIO'
  const isEntrada = !!item.folio
  const qrUrl = window.location.origin + `/consulta/${encodeURIComponent(folio)}`

  const fila = (label, value, mono = false) => (
    <div key={label} className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 gap-1 border-b border-[#E4E8F1]">
      <span className="text-xs font-bold uppercase tracking-wider text-[#8891A3]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
        {label}
      </span>
      <span className="text-sm font-semibold text-[#101828] text-right" style={{ fontFamily: mono ? "'IBM Plex Mono', monospace" : 'inherit' }}>
        {value || '—'}
      </span>
    </div>
  )

  const indicadores = indicadoresFn ? indicadoresFn(item) : []

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      style={{ backgroundColor: 'rgba(16, 24, 43, 0.65)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white rounded-2xl overflow-hidden shadow-2xl transition-all my-8"
        onClick={(e) => e.stopPropagation()}
        style={{ fontFamily: "'Inter', sans-serif" }}
      >
        {/* Header institucional */}
        <div
          className="px-6 py-5 flex items-center justify-between text-white"
          style={{ background: 'linear-gradient(135deg, #0a3a6b, #125faa)' }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center text-white shrink-0">
              <span className="material-symbols-outlined" style={{ fontSize: '22px' }}>
                {isEntrada ? 'inbox' : 'send'}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-white leading-tight" style={{ fontFamily: "'Manrope', sans-serif" }}>
                Ficha Técnica del Documento
              </h3>
              <p className="text-xs text-white/80 mt-0.5 font-medium">
                {isEntrada ? 'Correspondencia de Entrada' : 'Correspondencia de Salida'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            title="Cerrar ventana"
          >
            <span className="material-symbols-outlined" style={{ fontSize: '20px' }}>close</span>
          </button>
        </div>

        {/* Cuerpos de datos */}
        <div className="p-6 flex flex-col gap-6 max-h-[75vh] overflow-y-auto">

          {/* Folio + QR + Badges */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-4 p-4 rounded-xl bg-[#F5F7FB] border border-[#E4E8F1]">
            <div className="flex flex-col items-center sm:items-start gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#8891A3]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                {isEntrada ? 'Folio de Entrada' : 'Folio de Salida'}
              </span>
              <div
                className="px-4 py-2 rounded-xl bg-white border border-[#3E57D6] shadow-xs text-center"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                <span className="text-xl font-extrabold text-[#2E3FAE] tracking-wide">
                  {folio}
                </span>
              </div>

              {/* Status and indicadores badges */}
              <div className="mt-1">
                <StatusBadge estado={item.estado} estadosMap={estadosMap} indicadores={indicadores} />
              </div>
            </div>

            {/* Código QR */}
            <div className="flex flex-col items-center gap-1.5 shrink-0 bg-white p-2.5 rounded-xl border border-[#E4E8F1] shadow-xs">
              <QRCodeSVG value={qrUrl} size={90} />
              <span className="text-[10px] font-semibold text-[#8891A3]" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                QR de consulta
              </span>
            </div>
          </div>

          {/* Panel Destacado: ASUNTO COMPLETO */}
          <div className="flex flex-col gap-2 p-4 rounded-xl bg-white border-2 border-[#EAEDFB] shadow-xs">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#3E57D6]" style={{ fontSize: '18px' }}>
                subject
              </span>
              <span
                className="text-xs font-bold uppercase tracking-wider text-[#2E3FAE]"
                style={{ fontFamily: "'IBM Plex Mono', monospace" }}
              >
                Asunto Completo
              </span>
            </div>
            <p className="text-sm md:text-base font-medium text-[#101828] leading-relaxed whitespace-pre-wrap pt-1">
              {item.asunto || 'Sin asunto registrado.'}
            </p>
          </div>

          {/* Ficha técnica detallada */}
          <div className="flex flex-col">
            <h4
              className="text-xs font-extrabold uppercase tracking-widest text-[#2E3FAE] mb-2"
              style={{ fontFamily: "'Manrope', sans-serif" }}
            >
              Información del Registro
            </h4>

            {isEntrada ? (
              <>
                {fila('Remitente', item.remitenteNombre)}
                {item.remitenteInstitucion && fila('Institución', item.remitenteInstitucion)}
                {item.remitenteCargo && fila('Cargo', item.remitenteCargo)}
                {item.remitenteDomicilio && fila('Domicilio', item.remitenteDomicilio)}
                {item.remitenteEmail && fila('Correo Electrónico', item.remitenteEmail, true)}
                {item.remitenteTelefono && fila('Teléfono', item.remitenteTelefono, true)}
                {fila('Área Destinataria', item.areaDestinatariaNombre)}
                {fila('Tipo Documento', item.tipoDocumento, true)}
                {fila('Fojas', item.numeroFojas ? `${item.numeroFojas} fojas (${item.anexosSoporte || 'FISICO'})` : '—')}
                {item.anexosDescripcion && fila('Descripción Anexos', item.anexosDescripcion)}
                {fila('Fecha de Recepción', item.fechaRecepcion ? new Date(item.fechaRecepcion).toLocaleString('es-MX') : '—', true)}
              </>
            ) : (
              <>
                {fila('Destinatario', item.destinatarioNombre)}
                {item.destinatarioInstitucion && fila('Institución Destino', item.destinatarioInstitucion)}
                {item.destinatarioCargo && fila('Cargo', item.destinatarioCargo)}
                {item.destinatarioDomicilioCompleto && fila('Domicilio Destino', item.destinatarioDomicilioCompleto)}
                {fila('Área Remitente', item.areaRemitenteNombre || item.areaNombre)}
                {fila('Tipo Documento / Oficio', `${item.tipoDocumento || ''} ${item.numeroOficio ? `(${item.numeroOficio})` : ''}`, true)}
                {fila('Vía Despacho', item.viaDespacho || 'Pendiente de asignación', true)}
                {fila('Fecha de Registro', item.fechaRegistro ? new Date(item.fechaRegistro).toLocaleString('es-MX') : '—', true)}
              </>
            )}
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-[#F5F7FB] border-t border-[#E4E8F1] flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#101828] bg-white border border-[#E4E8F1] hover:bg-[#EEF1F7] transition-all shadow-xs"
            style={{ fontFamily: "'Manrope', sans-serif" }}
          >
            Cerrar Ficha
          </button>
        </div>

      </div>
    </div>
  )
}
