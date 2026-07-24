package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;

import java.util.List;

public interface SalidaService {

    RegistroSalidaResponse registrar(RegistroSalidaRequest request);

    RegistroSalidaResponse obtenerPorId(Long id);

    List<SalidaBandejaItemResponse> bandeja();
}
