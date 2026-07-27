package com.infodf.correspondencia.modules.auth.model;

import com.infodf.correspondencia.shared.enums.UserStatus;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Entidad alineada 1:1 con la tabla {@code users} del esquema V1.
 * created_at/updated_at los gestiona la BD (DEFAULT NOW() + trigger); Hibernate no los escribe.
 * La contraseña se guarda en {@code password_hash}.
 */
@Entity
@Table(name = "users")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(nullable = false, unique = true, length = 30)
    private String username;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(nullable = false, unique = true, length = 100)
    private String email;

    @Column(name = "first_name", nullable = false, length = 50)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 50)
    private String lastName;

    @Column(length = 20)
    private String phone;

    @Column(nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    @Builder.Default
    private UserStatus status = UserStatus.ACTIVE;

    @Column(name = "failed_attempts")
    @Builder.Default
    private Integer failedAttempts = 0;

    @Column(name = "blocked_until")
    private LocalDateTime blockedUntil;

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    /** Multi-rol RBAC vía entidad intermedia {@link UserRole} (captura assigned_at/assigned_by). */
    @OneToMany(mappedBy = "user", fetch = FetchType.EAGER,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<UserRole> userRoles = new ArrayList<>();

    /** Asignación de áreas (para R5/Personal de Área). */
    @OneToMany(mappedBy = "user", fetch = FetchType.EAGER,
            cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<UserArea> userAreas = new ArrayList<>();

    /** Devuelve los {@link Role} del usuario derivados de {@code userRoles}.
     *  Firma preservada: la consumen CustomUserDetailsService, AuthServiceImpl y UserMapper. */
    public Set<Role> getRoles() {
        if (userRoles == null) {
            return Collections.emptySet();
        }
        return userRoles.stream()
                .map(UserRole::getRole)
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(LinkedHashSet::new));
    }

    /** Devuelve el nombre completo para mostrar en UI. */
    public String getNombreCompleto() {
        return firstName + " " + lastName;
    }

    /** Conveniencia: ¿la cuenta está bloqueada temporalmente? */
    public boolean isBloqueado() {
        return blockedUntil != null && blockedUntil.isAfter(LocalDateTime.now());
    }
}
