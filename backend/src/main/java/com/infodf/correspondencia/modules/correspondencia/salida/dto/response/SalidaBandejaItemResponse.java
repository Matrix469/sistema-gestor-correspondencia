package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class SalidaBandejaItemResponse {

    private Long id;
    private String numeroControl;
    private String destinatarioNombre;
    private String destinatarioInstitucion;
    private String asunto;
    private String areaRemitenteNombre;
    private String estado;
    private String viaDespacho;
    private boolean urgente;
    private LocalDateTime fechaRegistro;
}
