package com.infodf.correspondencia.modules.auth.service;

import com.infodf.correspondencia.modules.auth.dto.request.ActualizarPerfilRequest;
import com.infodf.correspondencia.modules.auth.dto.request.RegistroUsuarioRequest;
import com.infodf.correspondencia.modules.auth.dto.response.ResumenUsuarioResponse;
import com.infodf.correspondencia.modules.auth.dto.response.UserResponse;
import com.infodf.correspondencia.modules.auth.mapper.UserMapper;
import com.infodf.correspondencia.modules.auth.model.Role;
import com.infodf.correspondencia.modules.auth.model.User;
import com.infodf.correspondencia.modules.auth.model.UserRole;
import com.infodf.correspondencia.modules.auth.repository.RoleRepository;
import com.infodf.correspondencia.modules.auth.repository.UserRepository;
import com.infodf.correspondencia.modules.auth.repository.UserRoleRepository;
import com.infodf.correspondencia.shared.enums.Rol;
import com.infodf.correspondencia.shared.enums.UserStatus;
import com.infodf.correspondencia.shared.exception.BusinessException;
import com.infodf.correspondencia.shared.exception.ResourceNotFoundException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserRoleRepository userRoleRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       RoleRepository roleRepository,
                       UserRoleRepository userRoleRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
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

    /** Obtener datos del perfil del usuario en sesión. */
    public UserResponse obtenerPerfilAutenticado() {
        Integer authId = obtenerIdAutenticado();
        if (authId == null) {
            throw new BusinessException("No hay una sesión de usuario activa.");
        }
        return obtenerPorId(authId);
    }

    /** Actualizar datos del perfil y opcionalmente cambiar contraseña del usuario en sesión. */
    @Transactional
    public UserResponse actualizarPerfilAutenticado(ActualizarPerfilRequest req) {
        Integer authId = obtenerIdAutenticado();
        if (authId == null) {
            throw new BusinessException("No hay una sesión de usuario activa.");
        }
        User user = userRepository.findById(authId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", authId));

        if (!user.getEmail().equalsIgnoreCase(req.getEmail().trim())
                && userRepository.findByEmail(req.getEmail().trim()).isPresent()) {
            throw new BusinessException("El correo ya está registrado por otro usuario.");
        }

        user.setFirstName(req.getFirstName().trim());
        user.setLastName(req.getLastName().trim());
        user.setEmail(req.getEmail().trim());
        user.setPhone(req.getPhone() != null ? req.getPhone().trim() : null);

        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            if (req.getCurrentPassword() == null || req.getCurrentPassword().isBlank()) {
                throw new BusinessException("Debe ingresar la contraseña actual para actualizar la contraseña.");
            }
            if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPasswordHash())) {
                throw new BusinessException("La contraseña actual es incorrecta.");
            }
            user.setPasswordHash(passwordEncoder.encode(req.getNewPassword()));
        }

        User updated = userRepository.save(user);
        return UserMapper.toResponse(updated);
    }

    /** HU01 — Alta de usuario (R1). Crea los UserRole con auditoría. */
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
                .userRoles(new ArrayList<>())
                .build();
        User saved = userRepository.save(user); // IDENTITY genera el id

        Integer assignedById = obtenerIdAutenticado();
        LocalDateTime ahora = LocalDateTime.now();
        roles.forEach(r -> saved.getUserRoles().add(
                UserRole.builder()
                        .user(saved)
                        .role(r)
                        .assignedAt(ahora)
                        .assignedById(assignedById)
                        .build()));
        userRepository.save(saved); // cascade inserta los UserRole

        return UserMapper.toResponse(saved);
    }

    /** HU05 — Reemplaza los roles de un usuario (R1). */
    @Transactional
    public UserResponse asignarRoles(Integer userId, List<String> codigos, Integer assignedById) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", userId));

        Set<Role> nuevosRoles = resolverRoles(codigos);
        if (nuevosRoles.isEmpty()) {
            throw new BusinessException("Debe asignar al menos un rol válido");
        }

        // ── Lockout: no dejar al sistema sin Administradores (R1) ──
        Set<Rol> actuales = user.getRoles().stream().map(Role::getName).collect(Collectors.toSet());
        Set<Rol> nuevos = nuevosRoles.stream().map(Role::getName).collect(Collectors.toSet());
        if (actuales.contains(Rol.R1) && !nuevos.contains(Rol.R1)
                && userRoleRepository.countByRole_Name(Rol.R1) <= 1) {
            throw new BusinessException(
                    "No se puede revocar el rol de Administrador (R1): es el último administrador del sistema.");
        }

        // ── Reemplazo limpio: DELETE y INSERT en flushes separados para evitar
        //    conflicto de PK compuesta (user_id, role_id) al reasignar el mismo rol. ──
        user.getUserRoles().clear();
        userRepository.flush();

        Integer byId = assignedById;
        LocalDateTime ahora = LocalDateTime.now();
        nuevosRoles.forEach(r -> user.getUserRoles().add(
                UserRole.builder()
                        .user(user)
                        .role(r)
                        .assignedAt(ahora)
                        .assignedById(byId)
                        .build()));
        userRepository.save(user); // cascade inserta los UserRole nuevos

        return UserMapper.toResponse(user);
    }

    /** HU05 — Cambia el estado (activo/inactivo) de un usuario (soft-delete). */
    @Transactional
    public UserResponse cambiarEstado(Integer userId, UserStatus nuevoStatus) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario", userId));

        if (nuevoStatus != UserStatus.ACTIVE && nuevoStatus != UserStatus.INACTIVE) {
            throw new BusinessException("Solo se permite cambiar a ACTIVE o INACTIVE.");
        }

        // Lockout: no deshabilitar al último Administrador (R1).
        if (nuevoStatus == UserStatus.INACTIVE
                && user.getRoles().stream().anyMatch(r -> r.getName() == Rol.R1)
                && userRoleRepository.countByRole_Name(Rol.R1) <= 1) {
            throw new BusinessException(
                    "No se puede deshabilitar al último Administrador (R1) del sistema.");
        }

        user.setStatus(nuevoStatus);
        return UserMapper.toResponse(userRepository.save(user));
    }

    /** Id del usuario autenticado (para assigned_by). Null si no hay sesión. */
    public Integer obtenerIdAutenticado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof UserDetails ud)) {
            return null;
        }
        return userRepository.findByUsername(ud.getUsername())
                .map(User::getId)
                .orElse(null);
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

    /** HU06 — Resumen de usuarios para el dashboard (R1): totales por estado y por rol. */
    public ResumenUsuarioResponse resumen() {
        long total = userRepository.count();
        Map<String, Long> porEstado = new LinkedHashMap<>();
        for (UserStatus s : UserStatus.values()) {
            porEstado.put(s.name(), userRepository.countByStatus(s));
        }
        Map<String, Long> porRol = new LinkedHashMap<>();
        for (Rol r : Rol.values()) {
            porRol.put(r.name(), userRoleRepository.countByRole_Name(r));
        }
        return ResumenUsuarioResponse.builder().total(total).porEstado(porEstado).porRol(porRol).build();
    }
}
