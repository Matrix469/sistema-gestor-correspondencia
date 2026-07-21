package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.SerieRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.SerieResponse;

import java.util.List;

public interface SerieService {

    List<SerieResponse> listar();

    SerieResponse obtenerPorId(Long id);

    SerieResponse crear(SerieRequest request);

    SerieResponse actualizar(Long id, SerieRequest request);

    void eliminar(Long id);
}
