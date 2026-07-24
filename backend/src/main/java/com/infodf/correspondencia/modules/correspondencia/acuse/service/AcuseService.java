package com.infodf.correspondencia.modules.correspondencia.acuse.service;

import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.EntregaAcuseAreaRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.request.RecibirAcuseRequest;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.AcuseStatusResponse;
import com.infodf.correspondencia.modules.correspondencia.acuse.dto.response.EntregaAcuseAreaResponse;

public interface AcuseService {

    AcuseStatusResponse recibir(RecibirAcuseRequest request);

    EntregaAcuseAreaResponse registrarEntregaArea(Long acuseId, EntregaAcuseAreaRequest request);

    AcuseStatusResponse obtenerPorId(Long id);
}
