package com.infodf.correspondencia.modules.catalogo.mapper;

import com.infodf.correspondencia.modules.catalogo.dto.request.SubserieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SubserieResponse;
import com.infodf.correspondencia.modules.catalogo.model.Subserie;

public class SubserieMapper {

    public static Subserie toEntity(SubserieRequest request) {
        if (request == null) {
            return null;
        }
        return Subserie.builder()
                .codigo(request.getCodigo())
                .nombre(request.getNombre())
                .descripcion(request.getDescripcion())
                .build();
    }

    public static SubserieResponse toResponse(Subserie subserie) {
        if (subserie == null) {
            return null;
        }
        return SubserieResponse.builder()
                .id(subserie.getId())
                .codigo(subserie.getCodigo())
                .nombre(subserie.getNombre())
                .descripcion(subserie.getDescripcion())
                .activa(subserie.isActiva())
                .build();
    }
}
