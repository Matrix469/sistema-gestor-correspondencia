package com.infodf.correspondencia.modules.correspondencia.devolucion.controller;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;
import com.infodf.correspondencia.modules.correspondencia.devolucion.service.DevolucionService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Módulo de devoluciones / no entrega (HU13). Path singular alineado al resto del dominio.
 * La restricción por rol (@PreAuthorize) se incorpora en la Fase 4.
 */
@RestController
@RequestMapping("/api/correspondencia/devolucion")
public class DevolucionController {

    private final DevolucionService devolucionService;

    public DevolucionController(DevolucionService devolucionService) {
        this.devolucionService = devolucionService;
    }

    /** HU13 — Registrar devolución / no entrega (R3 Supervisor UC, R4 Personal UC). */
    @PostMapping
    @PreAuthorize("hasAnyRole('R3','R4')")
    public ResponseEntity<DevolucionResponse> registrar(@Valid @RequestBody DevolucionRequest request) {
        return ResponseEntity.ok(devolucionService.registrar(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DevolucionResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(devolucionService.obtenerPorId(id));
    }
}
