package com.infodf.correspondencia.modules.auth.controller;

import com.infodf.correspondencia.modules.auth.dto.request.ActualizarPerfilRequest;
import com.infodf.correspondencia.modules.auth.dto.request.ActualizarRolesRequest;
import com.infodf.correspondencia.modules.auth.dto.request.CambiarEstadoRequest;
import com.infodf.correspondencia.modules.auth.dto.request.RegistroUsuarioRequest;
import com.infodf.correspondencia.modules.auth.dto.response.ResumenUsuarioResponse;
import com.infodf.correspondencia.modules.auth.dto.response.UserResponse;
import com.infodf.correspondencia.modules.auth.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    /** HU06 — Resumen de usuarios para el dashboard (R1). */
    @GetMapping("/resumen")
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<ResumenUsuarioResponse> resumen() {
        return ResponseEntity.ok(userService.resumen());
    }

    @GetMapping
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<List<UserResponse>> listar() {
        return ResponseEntity.ok(userService.listar());
    }

    /** Obtener perfil del usuario autenticado en sesión. */
    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserResponse> obtenerPerfilPropio() {
        return ResponseEntity.ok(userService.obtenerPerfilAutenticado());
    }

    /** Actualizar datos de perfil o contraseña del usuario autenticado. */
    @PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<UserResponse> actualizarPerfilPropio(@Valid @RequestBody ActualizarPerfilRequest request) {
        return ResponseEntity.ok(userService.actualizarPerfilAutenticado(request));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<UserResponse> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(userService.obtenerPorId(id));
    }

    /** HU01 — Alta de usuario (solo Administrador R1). */
    @PostMapping
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<UserResponse> crear(@Valid @RequestBody RegistroUsuarioRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(userService.crear(request));
    }

    /** HU05 — Asignación/modificación de roles (solo Administrador R1). */
    @PutMapping("/{id}/roles")
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<UserResponse> asignarRoles(@PathVariable Integer id,
                                                     @Valid @RequestBody ActualizarRolesRequest request) {
        Integer assignedById = userService.obtenerIdAutenticado();
        return ResponseEntity.ok(userService.asignarRoles(id, request.getRoles(), assignedById));
    }

    /** HU05 — Habilitar/deshabilitar usuario (soft-delete, solo Administrador R1). */
    @PatchMapping("/{id}/estado")
    @PreAuthorize("hasRole('R1')")
    public ResponseEntity<UserResponse> cambiarEstado(@PathVariable Integer id,
                                                      @Valid @RequestBody CambiarEstadoRequest request) {
        return ResponseEntity.ok(userService.cambiarEstado(id, request.getStatus()));
    }
}
