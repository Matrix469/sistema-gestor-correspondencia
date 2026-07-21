package com.infodf.correspondencia.modules.correspondencia.entrada.mapper;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import com.infodf.correspondencia.shared.enums.EstadoDocumento;

import java.time.LocalDateTime;

public class EntradaMapper {

    public static CorrespondenciaEntrada toEntity(RegistroEntradaRequest request) {
        if (request == null) {
            return null;
        }
        return CorrespondenciaEntrada.builder()
                .tipoDocumento(request.getTipoDocumento())
                .remitente(request.getRemitente())
                .asunto(request.getAsunto())
                .areaDestino(request.getAreaDestino())
                .estado(EstadoDocumento.REGISTRADO)
                .recibidoEn(LocalDateTime.now())
                .build();
    }

    public static RegistroEntradaResponse toResponse(CorrespondenciaEntrada e) {
        if (e == null) {
            return null;
        }
        return RegistroEntradaResponse.builder()
                .id(e.getId())
                .folio(e.getFolio())
                .tipoDocumento(e.getTipoDocumento())
                .remitente(e.getRemitente())
                .asunto(e.getAsunto())
                .estado(e.getEstado())
                .areaDestino(e.getAreaDestino())
                .recibidoEn(e.getRecibidoEn())
                .build();
    }

    public static BandejaItemResponse toBandejaItem(CorrespondenciaEntrada e) {
        if (e == null) {
            return null;
        }
        return BandejaItemResponse.builder()
                .id(e.getId())
                .folio(e.getFolio())
                .remitente(e.getRemitente())
                .asunto(e.getAsunto())
                .estado(e.getEstado())
                .recibidoEn(e.getRecibidoEn())
                .build();
    }
}
