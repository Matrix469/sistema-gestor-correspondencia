package com.infodf.correspondencia.modules.correspondencia.entrada.mapper;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;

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
                .build();
    }
}
