package com.infodf.correspondencia.modules.correspondencia.devolucion.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class DevolucionResponse {

    private Long id;
    private Long correspondenciaSalidaId;
    private String numeroControl;
    private String motivo;
    private String descripcion;
    private LocalDateTime fechaDevolucion;
}
