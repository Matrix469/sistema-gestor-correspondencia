package com.infodf.correspondencia.modules.correspondencia.salida.service;

import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.AsignacionMensajeroRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroPaqueteriaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.request.RegistroSalidaRequest;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioPaqueteriaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.EnvioRutaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RegistroSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.ResumenSalidaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.RutaSugeridaResponse;
import com.infodf.correspondencia.modules.correspondencia.salida.dto.response.SalidaBandejaItemResponse;

import java.util.List;

public interface SalidaService {

    RegistroSalidaResponse registrar(RegistroSalidaRequest request);

    RegistroSalidaResponse obtenerPorId(Long id);

    List<SalidaBandejaItemResponse> bandeja();

    EnvioRutaResponse asignarRuta(Long salidaId, AsignacionMensajeroRequest request);

    EnvioPaqueteriaResponse registrarPaqueteria(Long salidaId, RegistroPaqueteriaRequest request);

    /** HU06 — Resumen global de salida por estado (dashboard). */
    ResumenSalidaResponse resumen();

    /** HU06 — Resumen de salida por estado, filtrado por las áreas del R5 (dashboard). */
    ResumenSalidaResponse miResumen();

    /** HU10 — Sugiere ruta del día agrupando salidas PENDIENTE por zona (CP) + tiempo estimado. */
    RutaSugeridaResponse sugerirRuta();
}
