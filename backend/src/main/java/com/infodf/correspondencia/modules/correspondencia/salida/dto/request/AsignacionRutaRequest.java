package com.infodf.correspondencia.modules.correspondencia.salida.dto.request;

import com.infodf.correspondencia.shared.enums.TipoEnvio;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AsignacionRutaRequest {

    @NotNull(message = "El envío es obligatorio")
    private Long envioId;

    @NotNull(message = "El tipo de envío es obligatorio")
    private TipoEnvio tipoEnvio;

    @NotBlank(message = "La dirección de destino es obligatoria")
    private String direccionDestino;
}
