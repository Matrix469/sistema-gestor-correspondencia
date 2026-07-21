package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.RegistroUsuarioRequest;
import com.infodf.correspondencia.modules.auth.dto.response.UserResponse;
import com.infodf.correspondencia.modules.auth.mapper.UserMapper;
import com.infodf.correspondencia.modules.auth.model.Role;
import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.auth.repository.RoleRepository;
import com.infodf.correspondencia.modules.auth.repository.UserRepository;
import com.infodf.correspondencia.shared.enums.Rol;
import com.infodf.correspondencia.shared.enums.UserStatus;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserResponse> listar() {
        return userRepository.findAll().stream()
                .map(UserMapper::toResponse)
                .toList();
    }

    public UserResponse obtenerPorId(Integer id) {
        return userRepository.findById(id)
                .map(UserMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", id));
    }

    /** HU01 — Alta de usuario. El acceso está restringido a R1 con @PreAuthorize en el controller. */
    @Transactional
    public UserResponse crear(RegistroUsuarioRequest req) {
        String username = normalizarUsername(req.getUsername());

        if (userRepository.existsByUsername(username)) {
            throw new BusinessException("El nombre de usuario ya existe");
        }
        if (userRepository.findByEmail(req.getEmail()).isPresent()) {
            throw new BusinessException("El correo ya está registrado");
        }

        Set<Role> roles = resolverRoles(req.getRoles());
        if (roles.isEmpty()) {
            throw new BusinessException("Debe asignar al menos un rol válido");
        }

        User user = User.builder()
                .username(username)
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .email(req.getEmail())
                .firstName(req.getFirstName())
                .lastName(req.getLastName())
                .phone(req.getPhone())
                .status(UserStatus.ACTIVE)
                .failedAttempts(0)
                .roles(roles)
                .build();

        return UserMapper.toResponse(userRepository.save(user));
    }

    /** Minúsculas, espacios → '_', sin caracteres especiales (cumple el CHECK de la BD). */
    private String normalizarUsername(String raw) {
        String norm = raw == null ? "" : raw.toLowerCase().trim().replaceAll("\\s+", "_");
        if (!norm.matches("^[a-z0-9_]+$")) {
            throw new BusinessException("El usuario solo permite minúsculas, números y guiones bajos");
        }
        return norm;
    }

    private Set<Role> resolverRoles(List<String> codigos) {
        Set<Rol> rolesEnum = codigos.stream()
                .map(String::trim)
                .map(String::toUpperCase)
                .map(c -> {
                    try {
                        return Rol.valueOf(c);
                    } catch (IllegalArgumentException e) {
                        throw new BusinessException("Rol no válido: " + c);
                    }
                })
                .collect(Collectors.toSet());
        return new HashSet<>(roleRepository.findByNameIn(rolesEnum));
    }
}
