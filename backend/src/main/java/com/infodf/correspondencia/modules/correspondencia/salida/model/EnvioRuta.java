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

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Asignación de ruta a mensajero interno (HU10). Tabla {@code envios_rutas}.
 * Aplica cuando la salida se despacha por {@code via_despacho = MENSAJERO_INTERNO}.
 */
@Entity
@Table(name = "envios_rutas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EnvioRuta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_salida_id")
    private CorrespondenciaSalida correspondenciaSalida;

    /** FK a users.id (INTEGER en BD) → Supervisor UC que asigna. */
    @Column(name = "supervisor_id")
    private Integer supervisorId;

    @Column(name = "mensajero_nombre")
    private String mensajeroNombre;

    @Column(name = "fecha_asignacion")
    private LocalDateTime fechaAsignacion;

    @Column(name = "fecha_entrega_programada")
    private LocalDate fechaEntregaProgramada;

    @Column(name = "fecha_entrega_real")
    private LocalDateTime fechaEntregaReal;

    @Column(name = "lista_envio_generada")
    @Builder.Default
    private boolean listaEnvioGenerada = false;

    @Column(name = "lista_envio_url")
    private String listaEnvioUrl;

    @Column(columnDefinition = "TEXT")
    private String observaciones;
}
