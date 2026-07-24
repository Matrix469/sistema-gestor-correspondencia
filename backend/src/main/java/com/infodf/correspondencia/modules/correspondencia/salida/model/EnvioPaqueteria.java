package com.infodf.correspondencia.modules.correspondencia.salida.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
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

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Guía de paquetería privada / Correos México (HU10). Tabla {@code envios_por_paqueteria}.
 * Aplica cuando la salida se despacha por {@code via_despacho = PAQUETERIA_PRIVADA | CORREOS_MEXICO}.
 */
@Entity
@Table(name = "envios_por_paqueteria")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnvioPaqueteria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_salida_id")
    private CorrespondenciaSalida correspondenciaSalida;

    @Column
    private String empresa;

    @Column(name = "numero_guia")
    private String numeroGuia;

    @Column(name = "fecha_envio")
    private LocalDateTime fechaEnvio;

    @Column
    private BigDecimal costo;
}
