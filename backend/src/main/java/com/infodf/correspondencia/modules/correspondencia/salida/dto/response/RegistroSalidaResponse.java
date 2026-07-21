package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import com.infodf.correspondencia.shared.enums.EstadoDocumento;
import com.infodf.correspondencia.shared.enums.TipoDocumento;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RegistroSalidaResponse {

    private Long id;
    private String folio;
    private TipoDocumento tipoDocumento;
    private String destinatario;
    private String asunto;
    private String areaOrigen;
    private EstadoDocumento estado;
    private LocalDateTime enviadaEn;
}
