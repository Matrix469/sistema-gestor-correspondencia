package com.infodf.correspondencia.modules.correspondencia.salida.controller;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.service.SalidaService;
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
 * Módulo de correspondencia de salida (HU09). Absorbe envíos/rutas (HU10, Fase 2).
 * La restricción por rol (@PreAuthorize) se incorpora en la Fase 1.
 */
@RestController
@RequestMapping("/api/correspondencia/salida")
public class SalidaController {

    private final SalidaService salidaService;

    public SalidaController(SalidaService salidaService) {
        this.salidaService = salidaService;
    }

    @PostMapping
    public ResponseEntity<RegistroSalidaResponse> registrar(@Valid @RequestBody RegistroSalidaRequest request) {
        return ResponseEntity.ok(salidaService.registrar(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistroSalidaResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(salidaService.obtenerPorId(id));
    }

    @GetMapping("/bandeja")
    public ResponseEntity<List<SalidaBandejaItemResponse>> bandeja() {
        return ResponseEntity.ok(salidaService.bandeja());
    }
}
