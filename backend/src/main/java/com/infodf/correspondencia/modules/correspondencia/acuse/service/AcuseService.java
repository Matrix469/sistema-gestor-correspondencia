package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;

public interface AcuseService {

    AcuseStatusResponse recibir(RecibirAcuseRequest request);

    AcuseStatusResponse obtenerPorId(Long id);
}
