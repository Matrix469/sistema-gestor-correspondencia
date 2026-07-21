package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.ChangePasswordRequest;
import com.infodf.correspondencia.modules.auth.dto.request.LoginRequest;
import com.infodf.correspondencia.modules.auth.dto.response.AuthResponse;
import com.infodf.correspondencia.modules.auth.mapper.UserMapper;
import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.auth.repository.UserRepository;
import com.infodf.correspondencia.shared.enums.UserStatus;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class AuthServiceImpl implements AuthService {

    /** TODO: externalizar a la tabla {@code configuracion} (clave INTENTOS_FALLIDOS_MAX). */
    private static final int INTENTOS_MAX = 5;
    private static final int MINUTOS_BLOQUEO = 30;
    private static final String MSG_CREDENCIALES = "Usuario o contraseña incorrectos";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtTokenProvider jwtTokenProvider) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtTokenProvider = jwtTokenProvider;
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
        user.setPasswordHash(passwordEncoder.encode(request.getNueva()));
        userRepository.save(user);
    }
}
