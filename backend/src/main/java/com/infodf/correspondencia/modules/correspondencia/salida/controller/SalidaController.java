package com.infodf.correspondencia.modules.correspondencia.salida.controller;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionMensajeroRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroPaqueteriaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioPaqueteriaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioRutaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.ResumenSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RutaSugeridaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.service.SalidaService;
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

    /** HU09 — Registro de correspondencia de salida (R4 ventanilla / R5 personal de área). */
    @PostMapping
    @PreAuthorize("hasAnyRole('R4','R5')")
    public ResponseEntity<RegistroSalidaResponse> registrar(@Valid @RequestBody RegistroSalidaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(salidaService.registrar(request));
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegistroSalidaResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(salidaService.obtenerPorId(id));
    }

    @GetMapping("/bandeja")
    public ResponseEntity<List<SalidaBandejaItemResponse>> bandeja() {
        return ResponseEntity.ok(salidaService.bandeja());
    }

    /** HU06 — Resumen global de salida por estado (dashboard). */
    @GetMapping("/resumen")
    @PreAuthorize("hasAnyRole('R1','R2','R3','R4')")
    public ResponseEntity<ResumenSalidaResponse> resumen() {
        return ResponseEntity.ok(salidaService.resumen());
    }

    /** HU06 — Resumen de salida del R5 por estado (dashboard, filtrado por sus áreas). */
    @GetMapping("/mi-resumen")
    @PreAuthorize("hasRole('R5')")
    public ResponseEntity<ResumenSalidaResponse> miResumen() {
        return ResponseEntity.ok(salidaService.miResumen());
    }

    /** HU10 — Ruta sugerida del día: salidas PENDIENTE agrupadas por zona (CP) con tiempo estimado. */
    @GetMapping("/rutas/sugerencia")
    @PreAuthorize("hasRole('R3')")
    public ResponseEntity<RutaSugeridaResponse> rutaSugerida() {
        return ResponseEntity.ok(salidaService.sugerirRuta());
    }

    /** HU10 — Asignar mensajero interno (R3 Supervisor UC). PENDIENTE -> EN_RUTA. */
    @PostMapping("/{id}/ruta")
    @PreAuthorize("hasRole('R3')")
    public ResponseEntity<EnvioRutaResponse> asignarRuta(@PathVariable Long id,
                                                         @Valid @RequestBody AsignacionMensajeroRequest request) {
        return ResponseEntity.ok(salidaService.asignarRuta(id, request));
    }

    /** HU10 — Registrar guia de paqueteria (R3 Supervisor UC). PENDIENTE -> EN_RUTA. */
    @PostMapping("/{id}/paqueteria")
    @PreAuthorize("hasRole('R3')")
    public ResponseEntity<EnvioPaqueteriaResponse> registrarPaqueteria(@PathVariable Long id,
                                                                       @Valid @RequestBody RegistroPaqueteriaRequest request) {
        return ResponseEntity.ok(salidaService.registrarPaqueteria(id, request));
    }
}
