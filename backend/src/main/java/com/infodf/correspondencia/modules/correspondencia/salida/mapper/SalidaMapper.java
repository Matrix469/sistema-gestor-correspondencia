package com.infodf.correspondencia.modules.correspondencia.salida.mapper;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioRutaItem;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;

import java.time.LocalDateTime;

public class SalidaMapper {

    public static CorrespondenciaSalida toEntity(RegistroSalidaRequest request) {
        if (request == null) {
            return null;
        }
        return CorrespondenciaSalida.builder()
                .tipoDocumento(request.getTipoDocumento())
                .destinatarioNombre(request.getDestinatarioNombre())
                .destinatarioCargo(request.getDestinatarioCargo())
                .destinatarioInstitucion(request.getDestinatarioInstitucion())
                .destinatarioDomicilioCompleto(request.getDestinatarioDomicilioCompleto())
                .destinatarioTelefono(request.getDestinatarioTelefono())
                .destinatarioEmail(request.getDestinatarioEmail())
                .numeroOficio(request.getNumeroOficio())
                .asunto(request.getAsunto())
                .numeroFojas(request.getNumeroFojas())
                .anexosDescripcion(request.getAnexosDescripcion())
                .paqueteSeparado(request.isPaqueteSeparado())
                .urgente(request.isUrgente())
                .urgenteJustificacion(request.getUrgenteJustificacion())
                .fechaEnvioProgramado(request.getFechaEnvioProgramado())
                .fechaRegistro(LocalDateTime.now())
                .build();
        // numeroControl → trigger trg_folio_salida; estado → default "PENDIENTE" del builder;
        // areaRemitente/usuarioRegistroId los resuelve el service; createdAt/updatedAt → BD.
    }

    public static RegistroSalidaResponse toResponse(CorrespondenciaSalida s) {
        if (s == null) {
            return null;
        }
        return RegistroSalidaResponse.builder()
                .id(s.getId())
                .numeroControl(s.getNumeroControl())
                .estado(s.getEstado())
                .areaRemitenteId(s.getAreaRemitente() != null ? s.getAreaRemitente().getId() : null)
                .areaRemitenteNombre(s.getAreaRemitente() != null ? s.getAreaRemitente().getNombre() : null)
                .destinatarioNombre(s.getDestinatarioNombre())
                .destinatarioInstitucion(s.getDestinatarioInstitucion())
                .asunto(s.getAsunto())
                .tipoDocumento(s.getTipoDocumento())
                .urgente(s.isUrgente())
                .viaDespacho(s.getViaDespacho())
                .fechaRegistro(s.getFechaRegistro())
                .build();
    }

    public static SalidaBandejaItemResponse toBandejaItem(CorrespondenciaSalida s) {
        if (s == null) {
            return null;
        }
        return SalidaBandejaItemResponse.builder()
                .id(s.getId())
                .numeroControl(s.getNumeroControl())
                .destinatarioNombre(s.getDestinatarioNombre())
                .destinatarioInstitucion(s.getDestinatarioInstitucion())
                .asunto(s.getAsunto())
                .areaRemitenteNombre(s.getAreaRemitente() != null ? s.getAreaRemitente().getNombre() : null)
                .estado(s.getEstado())
                .viaDespacho(s.getViaDespacho())
                .urgente(s.isUrgente())
                .fechaRegistro(s.getFechaRegistro())
                .build();
    }

    /** HU10 — Item ligero para la ruta sugerida. */
    public static EnvioRutaItem toRutaItem(CorrespondenciaSalida s) {
        if (s == null) {
            return null;
        }
        return EnvioRutaItem.builder()
                .numeroControl(s.getNumeroControl())
                .destinatarioNombre(s.getDestinatarioNombre())
                .domicilio(s.getDestinatarioDomicilioCompleto())
                .urgente(s.isUrgente())
                .build();
    }
}
