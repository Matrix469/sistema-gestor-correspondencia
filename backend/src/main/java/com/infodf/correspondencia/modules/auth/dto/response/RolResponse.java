package com.infodf.correspondencia.modules.auth.dto.response;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

/**
 * Representación pública de un rol. No expone el enum Java: entrega un objeto
 * controlado con el código y la descripción legible para la UI.
 * assignedAt/assignedById son opcionales (auditoría de HU05); NON_NULL evita
 * alterar la shape que consume el frontend cuando no aplican.
 */
@Data
@Builder
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
public class RolResponse {

    private String codigo;
    private String descripcion;
    private String assignedAt;   // ISO-8601
    private Integer assignedById;
}
