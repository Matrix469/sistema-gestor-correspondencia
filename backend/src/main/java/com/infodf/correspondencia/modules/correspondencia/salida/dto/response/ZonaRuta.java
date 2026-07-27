package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/** Zona (CP) agrupando envíos pendientes, con tiempo estimado heurístico (HU10). */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ZonaRuta {

    private String zona;
    private List<EnvioRutaItem> envios;
    private int cantidad;
    private int tiempoEstimadoMin;
}
