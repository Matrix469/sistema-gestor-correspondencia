package com.infodf.correspondencia.modules.correspondencia.acuse.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class AcuseStatusResponse {

    private Long id;
    private Long correspondenciaSalidaId;
    private String numeroControl;
    private LocalDateTime fechaRecepcionAcuse;
    private LocalDate fechaEntregaDestinatario;
    private String nombreQuienRecibio;
    private String estado;
}
