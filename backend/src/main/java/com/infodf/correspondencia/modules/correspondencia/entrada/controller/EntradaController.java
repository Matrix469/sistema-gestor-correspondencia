package com.infodf.correspondencia.modules.correspondencia.entrada.controller;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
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
 * Módulo de correspondencia de entrada. Absorbe la funcionalidad de bandeja.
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

    /** Bandeja de entrada (integrada aquí; lectura para autenticados). */
    @GetMapping("/bandeja")
    public ResponseEntity<List<BandejaItemResponse>> bandeja() {
        return ResponseEntity.ok(entradaService.bandeja());
    }
}
