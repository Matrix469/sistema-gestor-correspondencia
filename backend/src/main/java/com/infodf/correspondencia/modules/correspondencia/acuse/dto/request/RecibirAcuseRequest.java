package com.infodf.correspondencia.modules.correspondencia.acuse.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class RecibirAcuseRequest {

    @NotNull(message = "La correspondencia de salida es obligatoria")
    private Long correspondenciaSalidaId;

    private LocalDate fechaEntregaDestinatario;

    @NotBlank(message = "El nombre de quien recibió es obligatorio")
    private String nombreQuienRecibio;

    private String firmaDigitalizadaUrl;
    private String observaciones;
}
