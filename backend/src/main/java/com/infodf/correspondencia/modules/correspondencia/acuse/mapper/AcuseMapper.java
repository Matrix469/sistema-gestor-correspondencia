package com.infodf.correspondencia.modules.correspondencia.acuse.mapper;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;

import java.time.LocalDateTime;

public class AcuseMapper {

    public static AcuseRecibo toEntity(RecibirAcuseRequest request) {
        if (request == null) {
            return null;
        }
        return AcuseRecibo.builder()
                .correspondenciaId(request.getCorrespondenciaId())
                .recibidoPor(request.getRecibidoPor())
                .firmaHash(request.getFirmaHash())
                .recibidoEn(LocalDateTime.now())
                .build();
    }

    public static AcuseStatusResponse toResponse(AcuseRecibo a) {
        if (a == null) {
            return null;
        }
        return AcuseStatusResponse.builder()
                .id(a.getId())
                .correspondenciaId(a.getCorrespondenciaId())
                .recibidoPor(a.getRecibidoPor())
                .recibidoEn(a.getRecibidoEn())
                .confirmado(a.getRecibidoEn() != null)
                .build();
    }
}
