package com.infodf.correspondencia.modules.correspondencia.salida.controller;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionRutaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.service.SalidaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Módulo de correspondencia de salida. Absorbe la funcionalidad de envíos/rutas.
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

    @PostMapping("/envios/ruta")
    public ResponseEntity<Void> asignarRuta(@Valid @RequestBody AsignacionRutaRequest request) {
        salidaService.asignarRuta(request);
        return ResponseEntity.noContent().build();
    }
}
