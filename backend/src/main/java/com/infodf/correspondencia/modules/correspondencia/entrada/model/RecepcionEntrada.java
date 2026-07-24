package com.infodf.correspondencia.modules.correspondencia.entrada.model;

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

import java.time.LocalDateTime;

/**
 * Recepción / recogida física de una entrada por el área (Paso 2 de HU11). Tabla {@code recepcion_entrada}.
 */
@Entity
@Table(name = "recepcion_entrada")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecepcionEntrada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_id")
    private CorrespondenciaEntrada correspondencia;

    /** FK a users.id (INTEGER en BD); usuario R5 que recoge. */
    @Column(name = "area_usuario_id")
    private Integer areaUsuarioId;

    @Column(name = "fecha_recepcion_fisica")
    private LocalDateTime fechaRecepcionFisica;

    @Column(name = "firma_digital", columnDefinition = "TEXT")
    private String firmaDigital;

    @Column(columnDefinition = "TEXT")
    private String observaciones;
}
