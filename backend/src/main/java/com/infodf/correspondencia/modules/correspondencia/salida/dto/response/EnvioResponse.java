package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import com.infodf.correspondencia.shared.enums.TipoEnvio;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class EnvioResponse {

    private Long id;
    private Long salidaId;
    private TipoEnvio tipoEnvio;
    private String direccionDestino;
    private LocalDateTime despachadoEn;
}
