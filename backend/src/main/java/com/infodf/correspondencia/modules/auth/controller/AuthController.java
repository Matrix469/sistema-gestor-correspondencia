package com.infodf.correspondencia.modules.auth.controller;

import com.infodf.correspondencia.modules.auth.dto.request.ChangePasswordRequest;
import com.infodf.correspondencia.modules.auth.dto.request.LoginRequest;
import com.infodf.correspondencia.modules.auth.dto.response.AuthResponse;
import com.infodf.correspondencia.modules.auth.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // POST http://localhost:8080/api/auth/login
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // POST http://localhost:8080/api/auth/cambiar-password
    @PostMapping("/cambiar-password")
    public ResponseEntity<Void> cambiarPassword(Authentication authentication,
            @Valid @RequestBody ChangePasswordRequest request) {
        authService.cambiarPassword(authentication.getName(), request);
        return ResponseEntity.noContent().build();
    }

    /**
     * HU04 - Cierre de sesión. Stateless: el cliente descarta el JWT.
     * El endpoint confirma al cliente; queda pendiente registrar el evento en audit_logs.
     * Las cabeceras Cache-Control: no-store las provee Spring Security por defecto.
     */
    // POST http://localhost:8080/api/auth/logout
    @PostMapping("/logout")
    public ResponseEntity<Void> logout() {
        return ResponseEntity.noContent().build();
    }
}
