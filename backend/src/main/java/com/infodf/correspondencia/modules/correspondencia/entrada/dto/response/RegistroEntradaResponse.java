package com.infodf.correspondencia.modules.correspondencia.entrada.dto.response;

import com.infodf.correspondencia.shared.enums.EstadoDocumento;
import com.infodf.correspondencia.shared.enums.TipoDocumento;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RegistroEntradaResponse {

    private Long id;
    private String folio;
    private TipoDocumento tipoDocumento;
    private String remitente;
    private String asunto;
    private EstadoDocumento estado;
    private String areaDestino;
    private LocalDateTime recibidoEn;
}
