package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RutaResponse {

    private Long id;
    private Long envioId;
    private String punto;
    private LocalDateTime pasadoEn;
}
