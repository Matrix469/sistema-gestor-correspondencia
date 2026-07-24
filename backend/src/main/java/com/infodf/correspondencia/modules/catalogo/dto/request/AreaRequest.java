package com.infodf.correspondencia.modules.catalogo.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AreaRequest {

    @NotBlank(message = "La clave del área es obligatoria")
    @Size(max = 20, message = "La clave debe tener máximo 20 caracteres")
    private String codigo;

    @NotBlank(message = "El nombre del área es obligatorio")
    @Size(max = 100, message = "El nombre debe tener máximo 100 caracteres")
    private String nombre;

    /** Área jerárquica superior (opcional; null = nivel central). */
    private Integer parentAreaId;
}
