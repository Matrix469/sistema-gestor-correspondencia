package com.infodf.correspondencia.modules.catalogo.controller;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.service.SerieService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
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

    @GetMapping
    public ResponseEntity<List<SerieResponse>> listar() {
        return ResponseEntity.ok(serieService.listar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SerieResponse> obtenerPorId(@PathVariable Long id) {
        return ResponseEntity.ok(serieService.obtenerPorId(id));
    }

    @PostMapping
    public ResponseEntity<SerieResponse> crear(@Valid @RequestBody SerieRequest request) {
        return ResponseEntity.ok(serieService.crear(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SerieResponse> actualizar(@PathVariable Long id,
                                                    @Valid @RequestBody SerieRequest request) {
        return ResponseEntity.ok(serieService.actualizar(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        serieService.eliminar(id);
        return ResponseEntity.noContent().build();
    }
}
