package com.infodf.correspondencia.modules.correspondencia.salida.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

import java.time.LocalDate;

/** HU10 — Asignación de mensajero interno (via_despacho = MENSAJERO_INTERNO). */
@Data
public class AsignacionMensajeroRequest {

    @NotBlank(message = "El nombre del mensajero es obligatorio")
    private String mensajeroNombre;

    private LocalDate fechaEntregaProgramada;
    private String observaciones;
}
