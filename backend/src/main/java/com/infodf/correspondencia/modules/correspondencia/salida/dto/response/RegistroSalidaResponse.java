package com.infodf.correspondencia.modules.correspondencia.salida.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class RegistroSalidaResponse {

    private Long id;
    private String numeroControl;
    private String estado;
    private Integer areaRemitenteId;
    private String areaRemitenteNombre;
    private String destinatarioNombre;
    private String destinatarioInstitucion;
    private String asunto;
    private String tipoDocumento;
    private boolean urgente;
    private String viaDespacho;
    private LocalDateTime fechaRegistro;
}
