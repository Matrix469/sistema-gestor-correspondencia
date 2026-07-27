package com.infodf.correspondencia.modules.correspondencia.entrada.mapper;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.NotificacionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RecepcionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.NotificacionEntrada;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.RecepcionEntrada;

import java.time.Duration;
import java.time.LocalDateTime;

public class EntradaMapper {

    public static CorrespondenciaEntrada toEntity(RegistroEntradaRequest request) {
        if (request == null) {
            return null;
        }
        return CorrespondenciaEntrada.builder()
                .tipoDocumento(request.getTipoDocumento())
                .remitenteNombre(request.getRemitenteNombre())
                .remitenteInstitucion(request.getRemitenteInstitucion())
                .remitenteCargo(request.getRemitenteCargo())
                .remitenteDomicilio(request.getRemitenteDomicilio())
                .remitenteTelefono(request.getRemitenteTelefono())
                .remitenteEmail(request.getRemitenteEmail())
                .asunto(request.getAsunto())
                .numeroFojas(request.getNumeroFojas())
                .anexosDescripcion(request.getAnexosDescripcion())
                .anexosSoporte(request.getAnexosSoporte())
                .confidencial(request.isConfidencial())
                .urgente(request.isUrgente())
                .fechaRecepcion(LocalDateTime.now())
                .build();
        // estado = "REGISTRADA" (default del builder); area la resuelve el service.
    }

    public static RegistroEntradaResponse toResponse(CorrespondenciaEntrada e) {
        if (e == null) {
            return null;
        }
        return RegistroEntradaResponse.builder()
                .id(e.getId())
                .folio(e.getFolio())
                .tipoDocumento(e.getTipoDocumento())
                .remitenteNombre(e.getRemitenteNombre())
                .remitenteInstitucion(e.getRemitenteInstitucion())
                .remitenteCargo(e.getRemitenteCargo())
                .remitenteDomicilio(e.getRemitenteDomicilio())
                .remitenteTelefono(e.getRemitenteTelefono())
                .remitenteEmail(e.getRemitenteEmail())
                .areaDestinatariaId(e.getArea() != null ? e.getArea().getId() : null)
                .areaDestinatariaNombre(e.getArea() != null ? e.getArea().getNombre() : null)
                .asunto(e.getAsunto())
                .numeroFojas(e.getNumeroFojas())
                .anexosDescripcion(e.getAnexosDescripcion())
                .anexosSoporte(e.getAnexosSoporte())
                .confidencial(e.isConfidencial())
                .urgente(e.isUrgente())
                .estado(e.getEstado())
                .fechaRecepcion(e.getFechaRecepcion())
                .build();
    }

    public static BandejaItemResponse toBandejaItem(CorrespondenciaEntrada e) {
        return toBandejaItem(e, null);
    }

    /** HU11 — Variante con fecha de notificación para calcular el SLA (bandeja R5). */
    public static BandejaItemResponse toBandejaItem(CorrespondenciaEntrada e, LocalDateTime notificadaAt) {
        if (e == null) {
            return null;
        }
        return BandejaItemResponse.builder()
                .id(e.getId())
                .folio(e.getFolio())
                .remitenteNombre(e.getRemitenteNombre())
                .remitenteInstitucion(e.getRemitenteInstitucion())
                .asunto(e.getAsunto())
                .areaDestinatariaNombre(e.getArea() != null ? e.getArea().getNombre() : null)
                .estado(e.getEstado())
                .urgente(e.isUrgente())
                .confidencial(e.isConfidencial())
                .fechaRecepcion(e.getFechaRecepcion())
                .notificadaAt(notificadaAt)
                .sla(calcularSla(e.getEstado(), notificadaAt))
                .build();
    }

    /** HU11 — Semáforo SLA sobre entradas NOTIFICADA: ≤4d VERDE · 5–6d AMBAR · ≥7d ROJO. */
    private static String calcularSla(String estado, LocalDateTime notificadaAt) {
        if (!"NOTIFICADA".equals(estado) || notificadaAt == null) {
            return null;
        }
        long dias = Duration.between(notificadaAt, LocalDateTime.now()).toDays();
        if (dias >= 7) {
            return "ROJO";
        }
        if (dias >= 5) {
            return "AMBAR";
        }
        return "VERDE";
    }

    public static NotificacionResponse toNotificacionResponse(NotificacionEntrada n) {
        if (n == null) {
            return null;
        }
        return NotificacionResponse.builder()
                .id(n.getId())
                .correspondenciaId(n.getCorrespondencia() != null ? n.getCorrespondencia().getId() : null)
                .folio(n.getCorrespondencia() != null ? n.getCorrespondencia().getFolio() : null)
                .areaId(n.getArea() != null ? n.getArea().getId() : null)
                .areaNombre(n.getArea() != null ? n.getArea().getNombre() : null)
                .tipo(n.getTipo())
                .enviadoAt(n.getEnviadoAt())
                .leido(n.isLeido())
                .estado(n.getCorrespondencia() != null ? n.getCorrespondencia().getEstado() : null)
                .build();
    }

    public static RecepcionResponse toRecepcionResponse(RecepcionEntrada r) {
        if (r == null) {
            return null;
        }
        return RecepcionResponse.builder()
                .id(r.getId())
                .correspondenciaId(r.getCorrespondencia() != null ? r.getCorrespondencia().getId() : null)
                .folio(r.getCorrespondencia() != null ? r.getCorrespondencia().getFolio() : null)
                .areaUsuarioId(r.getAreaUsuarioId())
                .fechaRecepcionFisica(r.getFechaRecepcionFisica())
                .observaciones(r.getObservaciones())
                .estado(r.getCorrespondencia() != null ? r.getCorrespondencia().getEstado() : null)
                .build();
    }
}
