package com.infodf.correspondencia.shared.util;

import org.springframework.stereotype.Component;

@Component
public class FolioGenerator {

    // TODO: la foliación consecutiva anual se delega a un trigger PostgreSQL BEFORE INSERT.
    //  Este generador solo complementa formato/normalización a nivel aplicación.
    public String generarPrefijo() {
        return java.time.LocalDate.now().getYear() + "-";
    }
}
