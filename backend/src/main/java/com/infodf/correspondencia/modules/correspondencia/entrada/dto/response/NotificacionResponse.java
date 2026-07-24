package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class NotificacionResponse {

    private Long id;
    private Long correspondenciaId;
    private String folio;
    private Integer areaId;
    private String areaNombre;
    private String tipo;
    private LocalDateTime enviadoAt;
    private boolean leido;
    private String estado;
}
