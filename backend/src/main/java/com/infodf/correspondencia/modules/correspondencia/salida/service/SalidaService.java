package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionMensajeroRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroPaqueteriaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioPaqueteriaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioRutaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;

import java.util.List;

public interface SalidaService {

    RegistroSalidaResponse registrar(RegistroSalidaRequest request);

    RegistroSalidaResponse obtenerPorId(Long id);

    List<SalidaBandejaItemResponse> bandeja();

    EnvioRutaResponse asignarRuta(Long salidaId, AsignacionMensajeroRequest request);

    EnvioPaqueteriaResponse registrarPaqueteria(Long salidaId, RegistroPaqueteriaRequest request);
}
