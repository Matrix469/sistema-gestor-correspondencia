package com.infodf.correspondencia.modules.correspondencia.acuse.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class AcuseStatusResponse {

    private Long id;
    private Long correspondenciaId;
    private String recibidoPor;
    private LocalDateTime recibidoEn;
    private boolean confirmado;
}
