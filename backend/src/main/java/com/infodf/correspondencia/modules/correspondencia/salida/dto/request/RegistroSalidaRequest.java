package com.infodf.correspondencia.modules.correspondencia.salida.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class RegistroSalidaRequest {

    @NotBlank(message = "El tipo de documento es obligatorio")
    private String tipoDocumento;

    /** Opcional: salida que responde a una entrada previa. */
    private Long entradaOrigenId;

    @NotNull(message = "El área remitente es obligatoria")
    private Integer areaRemitenteId;

    @NotBlank(message = "El nombre del destinatario es obligatorio")
    private String destinatarioNombre;

    private String destinatarioCargo;
    private String destinatarioInstitucion;

    @NotBlank(message = "El domicilio completo del destinatario es obligatorio")
    private String destinatarioDomicilioCompleto;

    private String destinatarioTelefono;
    private String destinatarioEmail;
    private String numeroOficio;

    @NotBlank(message = "El asunto es obligatorio")
    private String asunto;

    private Integer numeroFojas;
    private String anexosDescripcion;

    private boolean paqueteSeparado;
    private boolean urgente;
    private String urgenteJustificacion;

    private LocalDate fechaEnvioProgramado;
}
