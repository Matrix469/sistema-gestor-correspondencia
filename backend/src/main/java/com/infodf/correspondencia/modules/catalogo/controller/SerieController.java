package com.infodf.correspondencia.modules.catalogo.controller;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.request.SubserieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.ResumenCatalogoResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SubserieResponse;
import com.infodf.correspondencia.modules.catalogo.service.SerieService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/catalogo/series")
public class SerieController {

    private final SerieService serieService;

    public SerieController(SerieService serieService) {
        this.serieService = serieService;
    }

    /** HU06 — Resumen del catálogo para el dashboard (R2). */
    @GetMapping("/resumen")
    @PreAuthorize("hasAnyRole('R1', 'R2')")
    public ResponseEntity<ResumenCatalogoResponse> resumen() {
        return ResponseEntity.ok(serieService.resumen());
    }

    // Lectura: cualquier autenticado (R2/R4/R5 la necesitan para registrar correspondencia).
    @GetMapping
    public ResponseEntity<List<SerieResponse>> listar() {
        return ResponseEntity.ok(serieService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SerieResponse> obtenerPorId(@PathVariable Integer id) {
        return ResponseEntity.ok(serieService.obtenerPorId(id));
    }

    // Escritura: solo Coordinador de Archivos (R2) - HU07.
    @PostMapping
    @PreAuthorize("hasAnyRole('R1', 'R2')")
    public ResponseEntity<SerieResponse> crear(@Valid @RequestBody SerieRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serieService.crear(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('R1', 'R2')")
    public ResponseEntity<SerieResponse> actualizar(@PathVariable Integer id,
                                                    @Valid @RequestBody SerieRequest request) {
        return ResponseEntity.ok(serieService.actualizar(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('R1', 'R2')")
    public ResponseEntity<Void> eliminar(@PathVariable Integer id) {
        serieService.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    // --- Subseries ---

    @GetMapping("/{serieId}/subseries")
    public ResponseEntity<List<SubserieResponse>> listarSubseries(@PathVariable Integer serieId) {
        return ResponseEntity.ok(serieService.listarSubseries(serieId));
    }

    @PostMapping("/{serieId}/subseries")
    @PreAuthorize("hasAnyRole('R1', 'R2')")
    public ResponseEntity<SubserieResponse> crearSubserie(@PathVariable Integer serieId,
                                                          @Valid @RequestBody SubserieRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serieService.crearSubserie(serieId, request));
    }
}
