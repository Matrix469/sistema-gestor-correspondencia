package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import com.infodf.correspondencia.shared.enums.EstadoDocumento;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/**
 * Item de la bandeja de entrada (módulo bandeja integrado en entrada).
 */
@Data
@Builder
@AllArgsConstructor
public class BandejaItemResponse {

    private Long id;
    private String folio;
    private String remitente;
    private String asunto;
    private EstadoDocumento estado;
    private LocalDateTime recibidoEn;
}
