package com.infodf.correspondencia.modules.correspondencia.entrada.dto.request;

import lombok.Data;

/**
 * Datos de la recepción / recogida física de una entrada por el área (Paso 2 de HU11).
 * La fecha y el usuario R5 que recoge los fija el servidor.
 */
@Data
public class RecepcionRequest {

    private String firmaDigital;
    private String observaciones;
}
