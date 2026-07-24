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
                .fechaEntregaDestinatario(request.getFechaEntregaDestinatario())
                .nombreQuienRecibio(request.getNombreQuienRecibio())
                .firmaDigitalizadaUrl(request.getFirmaDigitalizadaUrl())
                .observaciones(request.getObservaciones())
                .fechaRecepcionAcuse(LocalDateTime.now())
                .build();
        // estado → default "RECIBIDO" del builder; correspondenciaSalida/usuarioRegistroId los resuelve el service.
    }

    public static AcuseStatusResponse toResponse(AcuseRecibo a) {
        if (a == null) {
            return null;
        }
        return AcuseStatusResponse.builder()
                .id(a.getId())
                .correspondenciaSalidaId(a.getCorrespondenciaSalida() != null ? a.getCorrespondenciaSalida().getId() : null)
                .numeroControl(a.getCorrespondenciaSalida() != null ? a.getCorrespondenciaSalida().getNumeroControl() : null)
                .fechaRecepcionAcuse(a.getFechaRecepcionAcuse())
                .fechaEntregaDestinatario(a.getFechaEntregaDestinatario())
                .nombreQuienRecibio(a.getNombreQuienRecibio())
                .estado(a.getEstado())
                .build();
    }
}
