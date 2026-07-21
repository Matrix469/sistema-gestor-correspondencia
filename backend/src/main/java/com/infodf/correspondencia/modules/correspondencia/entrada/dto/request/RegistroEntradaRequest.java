package com.infodf.correspondencia.modules.correspondencia.entrada.dto.request;

import com.infodf.correspondencia.shared.enums.TipoDocumento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegistroEntradaRequest {

    @NotNull(message = "El tipo de documento es obligatorio")
    private TipoDocumento tipoDocumento;

    @NotBlank(message = "El remitente es obligatorio")
    private String remitente;

    @NotBlank(message = "El asunto es obligatorio")
    private String asunto;

    private String areaDestino;
}
