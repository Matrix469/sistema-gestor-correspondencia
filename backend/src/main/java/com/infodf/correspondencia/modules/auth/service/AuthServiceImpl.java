package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.ChangePasswordRequest;
import com.infodf.correspondencia.modules.auth.dto.request.LoginRequest;
import com.infodf.correspondencia.modules.auth.dto.request.RestablecerPasswordRequest;
import com.infodf.correspondencia.modules.auth.dto.response.AuthResponse;
import com.infodf.correspondencia.modules.auth.mapper.UserMapper;
import com.infodf.correspondencia.modules.auth.model.PasswordHistory;
import com.infodf.correspondencia.modules.auth.model.PasswordResetToken;
import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.auth.repository.PasswordHistoryRepository;
import com.infodf.correspondencia.modules.auth.repository.PasswordResetTokenRepository;
import com.infodf.correspondencia.modules.auth.repository.UserRepository;
import com.infodf.correspondencia.shared.enums.UserStatus;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.security.JwtTokenProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@Transactional
@Slf4j
public class AuthServiceImpl implements AuthService {

    /** TODO: externalizar a la tabla {@code configuracion} (clave INTENTOS_FALLIDOS_MAX). */
    private static final int INTENTOS_MAX = 5;
    private static final int MINUTOS_BLOQUEO = 30;
    private static final String MSG_CREDENCIALES = "Usuario o contraseña incorrectos";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordHistoryRepository historyRepository;
    private final EmailService emailService;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider,
                           PasswordResetTokenRepository tokenRepository,
                           PasswordHistoryRepository historyRepository,
                           EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tokenRepository = tokenRepository;
        this.historyRepository = historyRepository;
        this.emailService = emailService;
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.getUsername())
                .orElseThrow(() -> new BusinessException(MSG_CREDENCIALES));

        // Mensaje defensivo: nunca revelar si el usuario existe.
        if (user.getStatus() == UserStatus.INACTIVE) {
            throw new BusinessException("La cuenta está inactiva. Contacte al administrador.");
        }
        if (user.isBloqueado()) {
            throw new BusinessException("Cuenta bloqueada por intentos fallidos. Intente más tarde.");
        }

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            registrarIntentoFallido(user);
            throw new BusinessException(MSG_CREDENCIALES);
        }

        // Éxito: resetear intentos y registrar último login.
        user.setFailedAttempts(0);
        user.setStatus(UserStatus.ACTIVE);
        user.setBlockedUntil(null);
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        List<String> roles = user.getRoles().stream()
                .map(r -> "ROLE_" + r.getName().name())
                .toList();
        String token = jwtTokenProvider.generarToken(user.getUsername(), roles);

        // TODO (HU02): insertar en audit_logs (event_type=LOGIN_SUCCESS, ip, user_id).

        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .user(UserMapper.toResponse(user))
                .build();
    }

    /** Incrementa intentos y bloquea la cuenta al llegar al máximo. */
    private void registrarIntentoFallido(User user) {
        int intentos = (user.getFailedAttempts() == null ? 0 : user.getFailedAttempts()) + 1;
        user.setFailedAttempts(intentos);
        if (intentos >= INTENTOS_MAX) {
            user.setStatus(UserStatus.BLOCKED);
            user.setBlockedUntil(LocalDateTime.now().plusMinutes(MINUTOS_BLOQUEO));
        }
        userRepository.save(user);
    }

    @Override
    public void cambiarPassword(String username, ChangePasswordRequest request) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new BusinessException("Usuario no encontrado"));
        if (!passwordEncoder.matches(request.getActual(), user.getPasswordHash())) {
            throw new BusinessException("La contraseña actual es incorrecta");
        }
        validarNoRepetida(user, request.getNueva());
        guardarHistorialYCambiar(user, request.getNueva());
    }

    /** HU03 — Solicitud de recuperación. Mensaje defensivo: no revela si el correo existe. */
    @Override
    public void solicitarRecuperacion(String email) {
        Optional<User> opt = userRepository.findByEmail(email);
        if (opt.isEmpty()) {
            // No hacer nada: el controller responde el mensaje genérico siempre.
            return;
        }
        User user = opt.get();
        tokenRepository.deleteByUserId(user.getId()); // invalida tokens previos
        String token = UUID.randomUUID().toString();
        tokenRepository.save(PasswordResetToken.builder()
                .userId(user.getId())
                .token(token)
                .expiry(LocalDateTime.now().plusHours(1))
                .build());
        emailService.enviarEnlaceRecuperacion(user.getEmail(), token);
        // TODO (HU03): registrar en audit_logs (correo solicitante + IP).
        log.info("Solicitud de recuperación de contraseña para {}", user.getEmail());
    }

    /** HU03 — Restablece la contraseña validando token, patrón y no-reutilización. */
    @Override
    public void restablecerPassword(RestablecerPasswordRequest request) {
        if (!request.getNueva().equals(request.getConfirmar())) {
            throw new BusinessException("Las contraseñas no coinciden.");
        }
        PasswordResetToken prt = tokenRepository.findByToken(request.getToken())
                .orElseThrow(() -> new BusinessException("El enlace no es válido o ya fue utilizado."));
        if (prt.getExpiry().isBefore(LocalDateTime.now())) {
            tokenRepository.delete(prt);
            throw new BusinessException("El enlace ha expirado. Solicite uno nuevo.");
        }
        User user = userRepository.findById(prt.getUserId())
                .orElseThrow(() -> new BusinessException("Usuario no encontrado."));

        validarNoRepetida(user, request.getNueva());
        guardarHistorialYCambiar(user, request.getNueva());

        tokenRepository.delete(prt); // token de un solo uso
        emailService.enviarNotificacionCambio(user.getEmail());
        // TODO (HU03): registrar en audit_logs.
        log.info("Contraseña restablecida para {}", user.getEmail());
    }

    /** Valida que la nueva contraseña no coincida con la actual ni las últimas 3 del historial. */
    private void validarNoRepetida(User user, String nueva) {
        List<String> previas = new ArrayList<>();
        previas.add(user.getPasswordHash()); // actual
        historyRepository.findTop3ByUserIdOrderByCreatedAtDesc(user.getId())
                .forEach(h -> previas.add(h.getPasswordHash()));
        for (String hash : previas) {
            if (passwordEncoder.matches(nueva, hash)) {
                throw new BusinessException(
                        "La nueva contraseña no puede ser igual a una de las últimas 3 utilizadas.");
            }
        }
    }

    /** Guarda el hash ANTERIOR en el historial y setea el nuevo. */
    private void guardarHistorialYCambiar(User user, String nueva) {
        historyRepository.save(PasswordHistory.builder()
                .userId(user.getId())
                .passwordHash(user.getPasswordHash())
                .build());
        user.setPasswordHash(passwordEncoder.encode(nueva));
        userRepository.save(user);
    }
}
