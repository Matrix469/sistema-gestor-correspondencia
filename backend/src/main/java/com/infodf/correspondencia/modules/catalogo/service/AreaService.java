package com.infodf.correspondencia.modules.catalogo.service;

import com.infodf.correspondencia.modules.catalogo.dto.request.AreaRequest;
import com.infodf.correspondencia.modules.catalogo.dto.response.AreaResponse;

import java.util.List;

public interface AreaService {

    List<AreaResponse> listar();

    AreaResponse obtenerPorId(Integer id);

    AreaResponse crear(AreaRequest request);

    AreaResponse actualizar(Integer id, AreaRequest request);

    /** Soft-delete: marca el área como inactiva (active=false). */
    void eliminar(Integer id);
}
