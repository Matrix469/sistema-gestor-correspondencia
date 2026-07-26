package com.infodf.correspondencia.modules.auth.service;

/**
 * Envío de correos del módulo de autenticación (HU03).
 * Punto de extensión: la implementación actual es de desarrollo (log en consola);
 * sustitúyela por una basada en {@code JavaMailSender} al configurar SMTP real.
 */
public interface EmailService {

    /** Enlace de restablecimiento con el token (vigencia 1h). */
    void enviarEnlaceRecuperacion(String toEmail, String token);

    /** Aviso de que la contraseña fue cambiada. */
    void enviarNotificacionCambio(String toEmail);
}
