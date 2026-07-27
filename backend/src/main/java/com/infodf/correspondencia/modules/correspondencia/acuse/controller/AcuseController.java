package com.infodf.correspondencia.modules.correspondencia.acuse.controller;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.EntregaAcuseAreaRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcusePendienteResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.EntregaAcuseAreaResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.service.AcuseService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Módulo de acuses de recibo (HU12). Path singular alineado al resto del dominio.
 * La restricción por rol (@PreAuthorize) se incorpora en la Fase 3.
 */
@RestController
@RequestMapping("/api/correspondencia/acuse")
public class AcuseController {

    private final AcuseService acuseService;

    public AcuseController(AcuseService acuseService) {
        this.acuseService = acuseService;
    }

    /** HU12 — Registrar acuse de recibo (R4 Personal UC). */
    @PostMapping
    @PreAuthorize("hasRole('R4')")
    public ResponseEntity<AcuseStatusResponse> recibir(@Valid @RequestBody RecibirAcuseRequest request) {
        return ResponseEntity.ok(acuseService.recibir(request));
    }

    /** HU12 (Paso 7, opcional) — Entregar el acuse al área remitente (R4). ACUSE_RECIBIDO → CICLO_CERRADO. */
    @PostMapping("/{id}/entrega-area")
    @PreAuthorize("hasRole('R4')")
    public ResponseEntity<EntregaAcuseAreaResponse> registrarEntregaArea(@PathVariable Long id,
                                                                         @RequestBody(required = false) EntregaAcuseAreaRequest request) {
        return ResponseEntity.ok(acuseService.registrarEntregaArea(id, request));
    }

    /** HU13 — Acuses pendientes de entregar al área (R4). */
    @GetMapping("/pendientes")
    @PreAuthorize("hasRole('R4')")
    public ResponseEntity<List<AcusePendienteResponse>> pendientes() {
        return ResponseEntity.ok(acuseService.pendientesEntrega());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AcuseStatusResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(acuseService.obtenerPorId(id));
    }
}
