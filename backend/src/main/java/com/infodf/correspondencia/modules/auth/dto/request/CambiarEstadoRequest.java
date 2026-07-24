package com.infodf.correspondencia.modules.auth.dto.request;

import com.infodf.correspondencia.shared.enums.UserStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

/** HU05 — Cuerpo del PATCH /api/users/{id}/estado: ACTIVE (habilitar) | INACTIVE (deshabilitar). */
@Data
public class CambiarEstadoRequest {

    @NotNull(message = "El estado es obligatorio")
    private UserStatus status;
}
