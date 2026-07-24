package com.infodf.correspondencia.modules.catalogo.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

/**
 * Resumen del catálogo (SIA) para el dashboard del Coordinador de Archivos (HU06).
 * Conteos de series, subseries y áreas del sistema.
 */
@Data
@Builder
@AllArgsConstructor
public class ResumenCatalogoResponse {

    private long seriesTotal;
    private long seriesActivas;
    private long subseriesTotal;
    private long subseriesActivas;
    private long areasTotal;
}
