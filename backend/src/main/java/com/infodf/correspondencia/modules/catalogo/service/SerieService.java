package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.request.SubserieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.ResumenCatalogoResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SubserieResponse;

import java.util.List;

public interface SerieService {

    List<SerieResponse> listar();

    SerieResponse obtenerPorId(Integer id);

    SerieResponse crear(SerieRequest request);

    SerieResponse actualizar(Integer id, SerieRequest request);

    /** Soft-delete: marca la serie como inactiva (active=false). */
    void eliminar(Integer id);

    // --- Subseries ---
    List<SubserieResponse> listarSubseries(Integer serieId);

    SubserieResponse crearSubserie(Integer serieId, SubserieRequest request);

    /** HU06 — Resumen del catálogo para el dashboard (R2): conteos de series/subseries/áreas. */
    ResumenCatalogoResponse resumen();
}
