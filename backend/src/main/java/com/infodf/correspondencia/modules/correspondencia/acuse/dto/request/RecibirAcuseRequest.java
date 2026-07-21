package com.infodf.correspondencia.modules.correspondencia.acuse.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RecibirAcuseRequest {

    @NotNull(message = "La correspondencia es obligatoria")
    private Long correspondenciaId;

    @NotBlank(message = "El receptor es obligatorio")
    private String recibidoPor;

    private String firmaHash;
}
