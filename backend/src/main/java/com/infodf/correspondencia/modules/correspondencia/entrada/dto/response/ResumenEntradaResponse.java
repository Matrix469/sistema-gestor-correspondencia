package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.Map;

/**
 * Resumen de correspondencia de entrada para el dashboard (HU06).
 * {@code porEstado} es un mapa sparse (sólo estados con filas); el frontend lee con {@code ?? 0}.
 * Invariante: {@code total == Σ porEstado.values()}.
 */
@Data
@Builder
@AllArgsConstructor
public class ResumenEntradaResponse {

    private long total;
    private Map<String, Long> porEstado;
}
