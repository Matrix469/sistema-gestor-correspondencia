package com.infodf.correspondencia.modules.auth.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.util.List;

@Data
public class RegistroUsuarioRequest {

    /** El backend normaliza a minúsculas y sustituye espacios por '_'. */
    @NotBlank(message = "El usuario es obligatorio")
    @Size(min = 8, max = 12, message = "El usuario debe tener entre 8 y 12 caracteres")
    private String username;

    /** 8+ caracteres, con mayúscula, minúscula, número y carácter especial (regla HU03/HU01). */
    @NotBlank(message = "La contraseña es obligatoria")
    @Pattern(
        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$",
        message = "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula, número y carácter especial"
    )
    private String password;

    @NotBlank(message = "El correo es obligatorio")
    @Email(message = "El correo no tiene un formato válido")
    private String email;

    @NotBlank(message = "El nombre es obligatorio")
    @Size(max = 50, message = "El nombre no puede exceder 50 caracteres")
    private String firstName;

    @NotBlank(message = "El apellido es obligatorio")
    @Size(max = 50, message = "El apellido no puede exceder 50 caracteres")
    private String lastName;

    @Pattern(regexp = "^[0-9]{8,13}$", message = "El teléfono debe tener entre 8 y 13 dígitos")
    private String phone;

    /** Lista de códigos de rol, ej. ["R1", "R4"]. Mínimo uno. */
    @NotEmpty(message = "Debe asignar al menos un rol")
    private List<String> roles;

    /** Opcional: IDs de áreas asignadas al usuario (especialmente para R5). */
    private List<Integer> areaIds;
}
