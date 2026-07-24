package com.infodf.correspondencia.modules.correspondencia.entrada.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class RegistroEntradaRequest {

    @NotBlank(message = "El tipo de documento es obligatorio")
    private String tipoDocumento;

    @NotBlank(message = "El nombre del remitente es obligatorio")
    private String remitenteNombre;

    private String remitenteInstitucion;
    private String remitenteCargo;
    private String remitenteDomicilio;
    private String remitenteTelefono;
    private String remitenteEmail;

    @NotNull(message = "El área destinataria es obligatoria")
    private Integer areaDestinatariaId;

    @NotBlank(message = "El asunto es obligatorio")
    private String asunto;

    private Integer numeroFojas;
    private String anexosDescripcion;
    private String anexosSoporte;

    private boolean confidencial;

    private boolean urgente;
}
