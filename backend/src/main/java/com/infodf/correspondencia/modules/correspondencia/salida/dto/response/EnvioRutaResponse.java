package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class EnvioRutaResponse {

    private Long id;
    private Long correspondenciaSalidaId;
    private String numeroControl;
    private Integer supervisorId;
    private String mensajeroNombre;
    private LocalDateTime fechaAsignacion;
    private LocalDate fechaEntregaProgramada;
    private String observaciones;
}
