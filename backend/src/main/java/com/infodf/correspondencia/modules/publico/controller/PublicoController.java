package com.infodf.correspondencia.modules.publico.controller;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ConsultaPublicaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.service.EntradaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Endpoints públicos (sin autenticación). HU08: consulta ciudadana del estado
 * de un documento de entrada escaneando el QR del acuse.
 */
@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    private final EntradaService entradaService;

    public PublicoController(EntradaService entradaService) {
        this.entradaService = entradaService;
    }

    /** HU08 — Consulta ciudadana por folio (acceso público vía QR). */
    @GetMapping("/consulta/{folio}")
    public ResponseEntity<ConsultaPublicaResponse> consultarPorFolio(@PathVariable String folio) {
        return ResponseEntity.ok(entradaService.consultarPorFolio(folio));
    }
}
