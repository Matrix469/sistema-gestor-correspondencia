package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RegistroEntradaResponse {

    private Long id;
    private String folio;
    private String tipoDocumento;

    private String remitenteNombre;
    private String remitenteInstitucion;
    private String remitenteCargo;
    private String remitenteDomicilio;
    private String remitenteTelefono;
    private String remitenteEmail;

    private Integer areaDestinatariaId;
    private String areaDestinatariaNombre;

    private String asunto;
    private Integer numeroFojas;
    private String anexosDescripcion;
    private String anexosSoporte;

    private boolean confidencial;
    private boolean urgente;
    private String estado;
    private LocalDateTime fechaRecepcion;
}
