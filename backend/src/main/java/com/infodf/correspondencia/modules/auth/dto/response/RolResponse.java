package com.infodf.correspondencia.modules.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

/**
 * Representación pública de un rol. No expone el enum Java: entrega un objeto
 * controlado con el código y la descripción legible para la UI.
 */
@Data
@Builder
@AllArgsConstructor
public class RolResponse {

    private String codigo;
    private String descripcion;
}
