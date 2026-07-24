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
                .motivo(request.getMotivo())
                .descripcion(request.getDescripcion())
                .observaciones(request.getObservaciones())
                .fechaDevolucion(LocalDateTime.now())
                .build();
        // correspondenciaSalida/usuarioRegistroId los resuelve el service.
    }

    public static DevolucionResponse toResponse(Devolucion d) {
        if (d == null) {
            return null;
        }
        return DevolucionResponse.builder()
                .id(d.getId())
                .correspondenciaSalidaId(d.getCorrespondenciaSalida() != null ? d.getCorrespondenciaSalida().getId() : null)
                .numeroControl(d.getCorrespondenciaSalida() != null ? d.getCorrespondenciaSalida().getNumeroControl() : null)
                .motivo(d.getMotivo())
                .descripcion(d.getDescripcion())
                .fechaDevolucion(d.getFechaDevolucion())
                .build();
    }
}
