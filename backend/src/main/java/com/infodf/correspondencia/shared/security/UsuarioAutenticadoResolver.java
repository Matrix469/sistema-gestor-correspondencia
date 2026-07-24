package com.infodf.correspondencia.shared.security;

import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.auth.repository.UserRepository;
import com.infodf.correspondencia.shared.exception.BusinessException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

/**
 * Resuelve el id del usuario autenticado a partir del SecurityContext. El JWT lleva como
 * subject el username (no el id), por lo que se resuelve vía {@code UserRepository.findByUsername}.
 * Componente reutilizable para auditoría (usuario_registro_id, supervisor_id, assigned_by).
 */
@Component
public class UsuarioAutenticadoResolver {

    private final UserRepository userRepository;

    public UsuarioAutenticadoResolver(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    /** Id del usuario autenticado. Lanza BusinessException si no hay sesión válida. */
    public Integer getId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetails ud)) {
            throw new BusinessException("No hay un usuario autenticado en la sesión.");
        }
        return userRepository.findByUsername(ud.getUsername())
                .map(User::getId)
                .orElseThrow(() -> new BusinessException("Usuario autenticado no encontrado."));
    }
}
