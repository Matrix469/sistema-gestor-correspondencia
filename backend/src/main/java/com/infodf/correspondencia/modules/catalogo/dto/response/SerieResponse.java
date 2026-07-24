package com.infodf.correspondencia.modules.catalogo.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class SerieResponse {

    private Integer id;
    private String codigo;
    private String nombre;
    private String descripcion;
    private Integer areaId;
    private String areaNombre;
    private boolean activa;

    /** Subseries asociadas (solo se poblan en consultas detalladas). */
    private List<SubserieResponse> subseries;
}
