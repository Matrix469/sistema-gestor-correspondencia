package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/** Ruta sugerida del día para el Supervisor UC (HU10): zonas ordenadas por urgencia/cantidad. */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RutaSugeridaResponse {

    private List<ZonaRuta> zonas;
    private int totalEnvios;
    private int totalZonas;
    private int tiempoTotalMin;
}
