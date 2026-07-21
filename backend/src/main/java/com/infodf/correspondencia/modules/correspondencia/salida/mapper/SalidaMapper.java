package com.infodf.correspondencia.modules.correspondencia.salida.mapper;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import com.infodf.correspondencia.shared.enums.EstadoDocumento;

public class SalidaMapper {

    public static CorrespondenciaSalida toEntity(RegistroSalidaRequest request) {
        if (request == null) {
            return null;
        }
        return CorrespondenciaSalida.builder()
                .tipoDocumento(request.getTipoDocumento())
                .destinatario(request.getDestinatario())
                .asunto(request.getAsunto())
                .areaOrigen(request.getAreaOrigen())
                .estado(EstadoDocumento.REGISTRADO)
                .build();
    }

    public static RegistroSalidaResponse toResponse(CorrespondenciaSalida s) {
        if (s == null) {
            return null;
        }
        return RegistroSalidaResponse.builder()
                .id(s.getId())
                .folio(s.getFolio())
                .tipoDocumento(s.getTipoDocumento())
                .destinatario(s.getDestinatario())
                .asunto(s.getAsunto())
                .areaOrigen(s.getAreaOrigen())
                .estado(s.getEstado())
                .enviadaEn(s.getEnviadaEn())
                .build();
    }
}
