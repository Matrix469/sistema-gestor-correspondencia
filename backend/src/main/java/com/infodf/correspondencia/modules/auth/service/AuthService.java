package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.LoginRequest;
import com.infodf.correspondencia.modules.auth.dto.response.AuthResponse;
import com.infodf.correspondencia.modules.auth.dto.request.ChangePasswordRequest;
import com.infodf.correspondencia.modules.auth.dto.request.RestablecerPasswordRequest;

public interface AuthService {

    AuthResponse login(LoginRequest request);

    void cambiarPassword(String username, ChangePasswordRequest request);

    /** HU03 — Genera un token de 1h y envía el enlace al correo (si existe el usuario). */
    void solicitarRecuperacion(String email);

    /** HU03 — Valida el token, aplica el patrón fuerte y actualiza la contraseña. */
    void restablecerPassword(RestablecerPasswordRequest request);
}
