package com.infodf.correspondencia.modules.catalogo.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SerieRequest {

    @NotBlank(message = "El código de la serie es obligatorio")
    private String codigo;

    @NotBlank(message = "El nombre de la serie es obligatorio")
    private String nombre;
}
