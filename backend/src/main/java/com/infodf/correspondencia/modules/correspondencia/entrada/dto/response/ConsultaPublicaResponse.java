package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Datos públicos de una entrada para consulta ciudadana vía QR (HU08).
 * No expone asunto ni datos sensibles (p. ej. confidencialidad).
 */
@Data
@Builder
@AllArgsConstructor
public class ConsultaPublicaResponse {

    private String folio;
    private String tipoDocumento;
    private String estado;
    private String areaDestinatariaNombre;
    private LocalDateTime fechaRecepcion;
}
