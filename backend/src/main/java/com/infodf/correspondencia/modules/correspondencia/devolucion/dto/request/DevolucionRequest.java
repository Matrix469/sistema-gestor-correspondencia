package com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class DevolucionRequest {

    @NotNull(message = "La correspondencia de salida es obligatoria")
    private Long correspondenciaSalidaId;

    /** Valores válidos: DESTINATARIO_AUSENTE | DIRECCION_INCORRECTA | RECHAZADO | NO_LOCALIZADO | OTRO. */
    @NotBlank(message = "El motivo de no entrega es obligatorio")
    private String motivo;

    private String descripcion;
    private String observaciones;
}
