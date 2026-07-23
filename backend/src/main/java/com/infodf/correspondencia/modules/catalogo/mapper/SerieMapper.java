package com.infodf.correspondencia.modules.catalogo.mapper;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.model.Serie;

public class SerieMapper {

    public static Serie toEntity(SerieRequest request) {
        if (request == null) {
            return null;
        }
        return Serie.builder()
                .codigo(request.getCodigo())
                .nombre(request.getNombre())
                .descripcion(request.getDescripcion())
                .build();
    }

    /** Respuesta ligera (sin subseries) para listados. */
    public static SerieResponse toResponseLite(Serie serie) {
        if (serie == null) {
            return null;
        }
        return base(serie).build();
    }

    /** Respuesta completa, incluyendo subseries. */
    public static SerieResponse toResponse(Serie serie) {
        if (serie == null) {
            return null;
        }
        return base(serie)
                .subseries(serie.getSubseries() == null ? java.util.List.of()
                        : serie.getSubseries().stream().map(SubserieMapper::toResponse).toList())
                .build();
    }

    private static SerieResponse.SerieResponseBuilder base(Serie serie) {
        return SerieResponse.builder()
                .id(serie.getId())
                .codigo(serie.getCodigo())
                .nombre(serie.getNombre())
                .descripcion(serie.getDescripcion())
                .activa(serie.isActiva())
                .areaId(serie.getArea() != null ? serie.getArea().getId() : null)
                .areaNombre(serie.getArea() != null ? serie.getArea().getNombre() : null);
    }
}
