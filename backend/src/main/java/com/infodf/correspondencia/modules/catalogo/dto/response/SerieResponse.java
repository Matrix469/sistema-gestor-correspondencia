package com.infodf.correspondencia.modules.catalogo.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class SerieResponse {

    private Long id;
    private String codigo;
    private String nombre;
}
