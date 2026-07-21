package com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response;

import com.infodf.correspondencia.shared.enums.MotivoNoEntrega;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class DevolucionResponse {

    private Long id;
    private Long correspondenciaId;
    private MotivoNoEntrega motivo;
    private String motivoTexto;
    private LocalDateTime devueltaEn;
}
