package com.infodf.correspondencia.modules.correspondencia.devolucion.service;

import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.request.DevolucionRequest;
import com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response.DevolucionResponse;

public interface DevolucionService {

    DevolucionResponse registrar(DevolucionRequest request);

    DevolucionResponse obtenerPorId(Long id);
}
