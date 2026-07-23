package com.infodf.correspondencia.modules.catalogo.mapper;

import com.infodf.correspondencia.modules.catalogo.dto.request.AreaRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.AreaResponse;
import com.infodf.correspondencia.modules.catalogo.model.Area;

public class AreaMapper {

    public static Area toEntity(AreaRequest request) {
        if (request == null) {
            return null;
        }
        return Area.builder()
                .codigo(request.getCodigo())
                .nombre(request.getNombre())
                .build();
    }

    public static AreaResponse toResponse(Area area) {
        if (area == null) {
            return null;
        }
        return AreaResponse.builder()
                .id(area.getId())
                .codigo(area.getCodigo())
                .nombre(area.getNombre())
                .activa(area.isActiva())
                .parentAreaId(area.getAreaPadre() != null ? area.getAreaPadre().getId() : null)
                .parentAreaNombre(area.getAreaPadre() != null ? area.getAreaPadre().getNombre() : null)
                .build();
    }
}
