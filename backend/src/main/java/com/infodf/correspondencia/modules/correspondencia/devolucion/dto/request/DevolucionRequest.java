package com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request;

import com.infodf.correspondencia.shared.enums.MotivoNoEntrega;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DevolucionRequest {

    @NotNull(message = "La correspondencia es obligatoria")
    private Long correspondenciaId;

    @NotNull(message = "El motivo de no entrega es obligatorio")
    private MotivoNoEntrega motivo;

    private String motivoTexto;
}
