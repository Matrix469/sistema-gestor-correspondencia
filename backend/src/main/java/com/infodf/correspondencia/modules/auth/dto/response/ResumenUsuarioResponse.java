package com.infodf.correspondencia.modules.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.Map;

/**
 * Resumen de usuarios para el dashboard de Administrador (HU06).
 * {@code porEstado} usa los valores de {@link com.infodf.correspondencia.shared.enums.UserStatus}
 * y {@code porRol} los de {@link com.infodf.correspondencia.shared.enums.Rol}.
 */
@Data
@Builder
@AllArgsConstructor
public class ResumenUsuarioResponse {

    private long total;
    private Map<String, Long> porEstado;
    private Map<String, Long> porRol;
}
