package com.infodf.correspondencia.modules.catalogo.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SerieRequest {

    @NotBlank(message = "El código de la serie es obligatorio")
    @Size(max = 20, message = "El código debe tener máximo 20 caracteres")
    private String codigo;

    @NotBlank(message = "El nombre de la serie es obligatorio")
    @Size(max = 100, message = "El nombre debe tener máximo 100 caracteres")
    private String nombre;

    private String descripcion;

    /** Área responsable de la serie (opcional). */
    private Integer areaId;
}
