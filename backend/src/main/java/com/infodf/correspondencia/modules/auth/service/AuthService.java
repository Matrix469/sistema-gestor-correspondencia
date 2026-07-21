package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.LoginRequest;
import com.infodf.correspondencia.modules.auth.dto.response.AuthResponse;
import com.infodf.correspondencia.modules.auth.dto.request.ChangePasswordRequest;

public interface AuthService {

    AuthResponse login(LoginRequest request);

    void cambiarPassword(String username, ChangePasswordRequest request);
}
