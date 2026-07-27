package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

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
    private String remitenteNombre;
    private String remitenteInstitucion;
    private String asunto;
    private String areaDestinatariaNombre;
    private String estado;
    private boolean urgente;
    private boolean confidencial;
    private LocalDateTime fechaRecepcion;
    /** Fecha en que se notificó al área (base del SLA). Null si no aplica. */
    private LocalDateTime notificadaAt;
    /** Semáforo SLA para entradas NOTIFICADA: VERDE / AMBAR / ROJO. Null si no aplica. */
    private String sla;
}
