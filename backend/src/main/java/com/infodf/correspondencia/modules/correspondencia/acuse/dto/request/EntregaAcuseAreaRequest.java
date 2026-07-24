package com.infodf.correspondencia.modules.correspondencia.acuse.dto.request;

import lombok.Data;

/**
 * Datos de la entrega del acuse al área remitente (Paso 7 de HU12, opcional).
 * La fecha de entrega la fija el servidor (now); el área se infiere del usuario autenticado.
 */
@Data
public class EntregaAcuseAreaRequest {

    /** Firma digital de quien recibe el acuse en el área remitente. */
    private String firmaDigitalRecibe;

    private String observaciones;
}
