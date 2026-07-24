package com.infodf.correspondencia.modules.correspondencia.entrada.controller;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.NotificarRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RecepcionRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.NotificacionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RecepcionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ResumenEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.service.EntradaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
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
 * Módulo de correspondencia de entrada (HU08 + HU11). Absorbe bandeja, notificación y recepción.
 */
@RestController
@RequestMapping("/api/correspondencia/entrada")
public class EntradaController {

    private final EntradaService entradaService;

    public EntradaController(EntradaService entradaService) {
        this.entradaService = entradaService;
    }

    /** HU08 — Registro de correspondencia de entrada (Personal UC, R4). */
    @PostMapping
    @PreAuthorize("hasRole('R4')")
    public ResponseEntity<RegistroEntradaResponse> registrar(@Valid @RequestBody RegistroEntradaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(entradaService.registrar(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistroEntradaResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(entradaService.obtenerPorId(id));
    }

    /** Bandeja global de entrada (UC: R3/R4). */
    @GetMapping("/bandeja")
    @PreAuthorize("hasAnyRole('R3','R4')")
    public ResponseEntity<List<BandejaItemResponse>> bandeja() {
        return ResponseEntity.ok(entradaService.bandeja());
    }

    /** HU11 — Bandeja personal del R5 (filtrada por sus áreas asignadas). */
    @GetMapping("/mi-bandeja")
    @PreAuthorize("hasRole('R5')")
    public ResponseEntity<List<BandejaItemResponse>> miBandeja() {
        return ResponseEntity.ok(entradaService.miBandeja());
    }

    /** HU06 — Resumen global de entrada por estado (dashboard). */
    @GetMapping("/resumen")
    @PreAuthorize("hasAnyRole('R1','R2','R3','R4')")
    public ResponseEntity<ResumenEntradaResponse> resumen() {
        return ResponseEntity.ok(entradaService.resumen());
    }

    /** HU06 — Resumen de entrada del R5 por estado (dashboard, filtrado por sus áreas). */
    @GetMapping("/mi-resumen")
    @PreAuthorize("hasRole('R5')")
    public ResponseEntity<ResumenEntradaResponse> miResumen() {
        return ResponseEntity.ok(entradaService.miResumen());
    }

    /** HU11 — Notificar al área destinataria (R3/R4): REGISTRADA → NOTIFICADA. */
    @PostMapping("/{id}/notificar")
    @PreAuthorize("hasAnyRole('R3','R4')")
    public ResponseEntity<NotificacionResponse> notificar(@PathVariable Long id,
                                                          @RequestBody(required = false) NotificarRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(entradaService.notificar(id, request));
    }

    /** HU11 — Recepción / recogida por el área (R5): NOTIFICADA → RECOGIDA. */
    @PostMapping("/{id}/recepcion")
    @PreAuthorize("hasRole('R5')")
    public ResponseEntity<RecepcionResponse> recibir(@PathVariable Long id,
                                                     @RequestBody(required = false) RecepcionRequest request) {
        return ResponseEntity.ok(entradaService.recibir(id, request));
    }
}
