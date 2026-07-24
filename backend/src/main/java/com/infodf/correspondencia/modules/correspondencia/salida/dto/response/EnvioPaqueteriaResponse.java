package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class EnvioPaqueteriaResponse {

    private Long id;
    private Long correspondenciaSalidaId;
    private String numeroControl;
    private String empresa;
    private String numeroGuia;
    private LocalDateTime fechaEnvio;
    private BigDecimal costo;
}
