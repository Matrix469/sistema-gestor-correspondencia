package com.infodf.correspondencia.modules.correspondencia.acuse.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/** Acuse pendiente de entregar al área remitente (HU13): salida en ACUSE_RECIBIDO. */
@Data
@Builder
@AllArgsConstructor
public class AcusePendienteResponse {

    private Long acuseId;
    private String numeroControl;
    private String destinatarioNombre;
    private String areaRemitenteNombre;
    private LocalDateTime fechaRecepcionAcuse;
}
