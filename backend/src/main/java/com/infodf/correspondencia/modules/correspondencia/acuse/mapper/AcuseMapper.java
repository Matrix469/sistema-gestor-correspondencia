package com.infodf.correspondencia.modules.correspondencia.acuse.mapper;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.EntregaAcuseAreaRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.EntregaAcuseAreaResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import com.infodf.correspondencia.modules.correspondencia.acuse.model.EntregaAcuseArea;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;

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

    public static EntregaAcuseArea toEntity(EntregaAcuseAreaRequest request) {
        if (request == null) {
            return null;
        }
        return EntregaAcuseArea.builder()
                .firmaDigitalRecibe(request.getFirmaDigitalRecibe())
                .observaciones(request.getObservaciones())
                .build();
        // acuse / areaRemitenteUsuarioId / fechaEntrega los resuelve el service.
    }

    public static EntregaAcuseAreaResponse toResponse(EntregaAcuseArea e, CorrespondenciaSalida salida) {
        if (e == null) {
            return null;
        }
        return EntregaAcuseAreaResponse.builder()
                .id(e.getId())
                .acuseId(e.getAcuse() != null ? e.getAcuse().getId() : null)
                .numeroControl(salida != null ? salida.getNumeroControl() : null)
                .estado(salida != null ? salida.getEstado() : null)
                .fechaEntrega(e.getFechaEntrega())
                .build();
    }
}
