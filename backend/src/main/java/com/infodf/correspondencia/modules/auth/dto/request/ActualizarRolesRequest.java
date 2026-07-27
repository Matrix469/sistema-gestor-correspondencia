package com.infodf.correspondencia.modules.auth.dto.request;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

/** HU05 — Cuerpo del PUT /api/users/{id}/roles: códigos de rol (R1-R5) y opcionalmente áreas asignadas. */
@Data
public class ActualizarRolesRequest {

    @NotEmpty(message = "El usuario debe tener al menos un rol")
    private List<String> roles;

    /** Opcional: IDs de áreas asignadas al usuario (especialmente para R5). */
    private List<Integer> areaIds;
}
