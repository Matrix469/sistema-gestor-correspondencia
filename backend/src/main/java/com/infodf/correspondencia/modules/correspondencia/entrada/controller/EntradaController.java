package com.infodf.correspondencia.modules.correspondencia.entrada.controller;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.service.EntradaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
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

    @PostMapping
    public ResponseEntity<RegistroEntradaResponse> registrar(@Valid @RequestBody RegistroEntradaRequest request) {
        return ResponseEntity.ok(entradaService.registrar(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistroEntradaResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(entradaService.obtenerPorId(id));
    }

    @GetMapping("/bandeja")
    public ResponseEntity<List<BandejaItemResponse>> bandeja() {
        return ResponseEntity.ok(entradaService.bandeja());
    }
}
