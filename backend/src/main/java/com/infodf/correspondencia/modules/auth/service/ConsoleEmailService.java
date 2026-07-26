package com.infodf.correspondencia.modules.auth.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Implementación de DESARROLLO: NO envía correo real. Loguea el enlace de
 * recuperación en la consola del backend para que lo copies y pruebes HU03 sin SMTP.
 */
@Service
@Slf4j
public class ConsoleEmailService implements EmailService {

    @Value("${app.base-url:http://localhost:5173}")
    private String baseUrl;

    @Override
    public void enviarEnlaceRecuperacion(String toEmail, String token) {
        String enlace = baseUrl + "/restablecer?token=" + token;
        log.info("====== CORREO DE RECUPERACIÓN (DEV) ======");
        log.info("Para: {}", toEmail);
        log.info("Enlace de restablecimiento (válido 1h): {}", enlace);
        log.info("==========================================");
    }

    @Override
    public void enviarNotificacionCambio(String toEmail) {
        log.info("====== CORREO DE NOTIFICACIÓN (DEV) ======");
        log.info("Para: {} — tu contraseña fue cambiada correctamente.", toEmail);
        log.info("==========================================");
    }
}
