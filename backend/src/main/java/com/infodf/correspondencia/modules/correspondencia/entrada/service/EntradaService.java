package com.infodf.correspondencia.modules.correspondencia.entrada.service;

import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.NotificarRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RecepcionRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.request.RegistroEntradaRequest;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.BandejaItemResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.NotificacionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RecepcionResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ConsultaPublicaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.RegistroEntradaResponse;
import com.infodf.correspondencia.modules.correspondencia.entrada.dto.response.ResumenEntradaResponse;

import java.util.List;

public interface EntradaService {

    RegistroEntradaResponse registrar(RegistroEntradaRequest request);

    RegistroEntradaResponse obtenerPorId(Long id);

    /** Bandeja global (UC: R3/R4). */
    List<BandejaItemResponse> bandeja();

    /** Bandeja del R5 (filtrada por sus áreas asignadas). */
    List<BandejaItemResponse> miBandeja();

    /** HU11 — Notificar al área destinataria (R3/R4): REGISTRADA → NOTIFICADA. */
    NotificacionResponse notificar(Long id, NotificarRequest request);

    /** HU11 — Recepción / recogida por el área (R5): NOTIFICADA → RECOGIDA. */
    RecepcionResponse recibir(Long id, RecepcionRequest request);

    /** HU06 — Resumen global de entrada por estado (dashboard). */
    ResumenEntradaResponse resumen();

    /** HU06 — Resumen de entrada por estado, filtrado por las áreas del R5 (dashboard). */
    ResumenEntradaResponse miResumen();

    /** HU08 — Consulta pública por folio (acceso ciudadano vía QR, sin auth). */
    ConsultaPublicaResponse consultarPorFolio(String folio);
}
