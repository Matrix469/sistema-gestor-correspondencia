package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.request.SubserieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;
import com.infodf.correspondencia.modules.catalogo.dto.response.SubserieResponse;

import java.util.List;

public interface SerieService {

    List<SerieResponse> listar();

    SerieResponse obtenerPorId(Long id);

    SerieResponse crear(SerieRequest request);

    SerieResponse actualizar(Long id, SerieRequest request);

    /** Soft-delete: marca la serie como inactiva (active=false). */
    void eliminar(Long id);

    // --- Subseries ---
    List<SubserieResponse> listarSubseries(Long serieId);

    SubserieResponse crearSubserie(Long serieId, SubserieRequest request);
}
