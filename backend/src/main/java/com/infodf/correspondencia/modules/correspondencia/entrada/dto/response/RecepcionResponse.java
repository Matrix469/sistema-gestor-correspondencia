package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RecepcionResponse {

    private Long id;
    private Long correspondenciaId;
    private String folio;
    private Integer areaUsuarioId;
    private LocalDateTime fechaRecepcionFisica;
    private String observaciones;
    private String estado;
}
