package com.infodf.correspondencia.modules.correspondencia.salida.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** HU10 — Registro de guía de paquetería (via_despacho = PAQUETERIA_PRIVADA | CORREOS_MEXICO). */
@Data
public class RegistroPaqueteriaRequest {

    @NotBlank(message = "La empresa es obligatoria")
    private String empresa;

    @NotBlank(message = "El número de guía es obligatorio")
    private String numeroGuia;

    /** PAQUETERIA_PRIVADA | CORREOS_MEXICO. */
    @NotNull(message = "La vía de despacho es obligatoria")
    private String via;

    private LocalDateTime fechaEnvio;
    private BigDecimal costo;
    private String observaciones;
}
