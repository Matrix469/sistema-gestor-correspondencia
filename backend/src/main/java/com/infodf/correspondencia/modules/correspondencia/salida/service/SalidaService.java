package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionRutaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;

public interface SalidaService {

    RegistroSalidaResponse registrar(RegistroSalidaRequest request);

    RegistroSalidaResponse obtenerPorId(Long id);

    // Envíos/rutas (módulo envio integrado aquí).
    void asignarRuta(AsignacionRutaRequest request);
}
