package com.infodf.correspondencia.modules.auth.dto.request;

import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

/** HU05 — Cuerpo del PUT /api/users/{id}/roles: códigos de rol a asignar (R1-R5). */
@Data
public class ActualizarRolesRequest {

    @NotEmpty(message = "El usuario debe tener al menos un rol")
    private List<String> roles;
}
