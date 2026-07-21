package com.infodf.correspondencia.modules.correspondencia.devolucion.mapper;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;
import com.infodf.correspondencia.modules.correspondencia.devolucion.model.Devolucion;

import java.time.LocalDateTime;

public class DevolucionMapper {

    public static Devolucion toEntity(DevolucionRequest request) {
        if (request == null) {
            return null;
        }
        return Devolucion.builder()
                .correspondenciaId(request.getCorrespondenciaId())
                .motivo(request.getMotivo())
                .motivoTexto(request.getMotivoTexto())
                .devueltaEn(LocalDateTime.now())
                .build();
    }

    public static DevolucionResponse toResponse(Devolucion d) {
        if (d == null) {
            return null;
        }
        return DevolucionResponse.builder()
                .id(d.getId())
                .correspondenciaId(d.getCorrespondenciaId())
                .motivo(d.getMotivo())
                .motivoTexto(d.getMotivoTexto())
                .devueltaEn(d.getDevueltaEn())
                .build();
    }
}
