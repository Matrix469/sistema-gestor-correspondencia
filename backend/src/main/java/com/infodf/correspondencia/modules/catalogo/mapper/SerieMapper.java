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
                .build();
    }

    public static SerieResponse toResponse(Serie serie) {
        if (serie == null) {
            return null;
        }
        return SerieResponse.builder()
                .id(serie.getId())
                .codigo(serie.getCodigo())
                .nombre(serie.getNombre())
                .build();
    }
}
