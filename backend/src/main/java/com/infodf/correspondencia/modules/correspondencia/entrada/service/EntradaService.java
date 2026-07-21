package com.infodf.correspondencia.modules.correspondencia.entrada.service;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;

import java.util.List;

public interface EntradaService {

    RegistroEntradaResponse registrar(RegistroEntradaRequest request);

    RegistroEntradaResponse obtenerPorId(Long id);

    // Bandeja de entrada (módulo bandeja integrado aquí).
    List<BandejaItemResponse> bandeja();
}
