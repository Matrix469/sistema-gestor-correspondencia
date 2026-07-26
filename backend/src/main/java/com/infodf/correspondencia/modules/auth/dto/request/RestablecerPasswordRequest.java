package com.infodf.correspondencia.modules.auth.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RestablecerPasswordRequest {

    @NotBlank(message = "El token es obligatorio")
    private String token;

    /** 8–16 caracteres, con mayúscula, minúscula, número y especial; sin espacios. */
    @NotBlank(message = "La nueva contraseña es obligatoria")
    @Size(min = 8, max = 16, message = "La contraseña debe tener entre 8 y 16 caracteres")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[!@#$%^&*])[\\S]{8,16}$",
        message = "Debe incluir mayúscula, minúscula, número y un carácter especial (!@#$%^&*), sin espacios"
    )
    private String nueva;

    @NotBlank(message = "La confirmación de contraseña es obligatoria")
    private String confirmar;
}
