package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/** Envío individual dentro de una zona de ruta sugerida (HU10). */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnvioRutaItem {

    private String numeroControl;
    private String destinatarioNombre;
    private String domicilio;
    private boolean urgente;
}
