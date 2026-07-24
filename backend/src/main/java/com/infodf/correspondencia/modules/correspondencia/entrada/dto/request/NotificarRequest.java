package com.infodf.correspondencia.modules.correspondencia.entrada.dto.request;

import lombok.Data;

/**
 * Notificación de una entrada al área destinataria (Paso 1 de HU11).
 * {@code tipo} opcional, por defecto EMAIL (CHECK de BD: EMAIL | PUSH | AMBOS).
 */
@Data
public class NotificarRequest {

    private String tipo;
}
