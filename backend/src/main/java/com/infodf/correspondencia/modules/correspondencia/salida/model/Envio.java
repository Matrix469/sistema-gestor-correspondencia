package com.infodf.correspondencia.modules.correspondencia.salida.model;

import com.infodf.correspondencia.shared.enums.TipoEnvio;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Despacho físico/digital de una correspondencia de salida (módulo envio integrado en salida).
 */
@Entity
@Table(name = "envios")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Envio {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "salida_id")
    private CorrespondenciaSalida salida;

    @Enumerated(EnumType.STRING)
    private TipoEnvio tipoEnvio;

    private String direccionDestino;
    private LocalDateTime despachadoEn;
}
