package com.infodf.correspondencia.modules.correspondencia.acuse.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Respuesta tras registrar la entrega del acuse al área remitente (salida → CICLO_CERRADO).
 */
@Data
@Builder
@AllArgsConstructor
public class EntregaAcuseAreaResponse {

    private Long id;
    private Long acuseId;
    private String numeroControl;
    private String estado;
    private LocalDateTime fechaEntrega;
}
