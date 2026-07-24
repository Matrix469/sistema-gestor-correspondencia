package com.infodf.correspondencia.modules.correspondencia.acuse.model;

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
 * Entrega del acuse al área remitente (Paso 7, opcional en HU12). Tabla {@code entrega_acuses_area}.
 */
@Entity
@Table(name = "entrega_acuses_area")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntregaAcuseArea {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "acuse_id")
    private AcuseRecibo acuse;

    /** FK a users.id (INTEGER en BD). */
    @Column(name = "area_remitente_usuario_id")
    private Integer areaRemitenteUsuarioId;

    @Column(name = "fecha_entrega")
    private LocalDateTime fechaEntrega;

    @Column(name = "firma_digital_recibe", columnDefinition = "TEXT")
    private String firmaDigitalRecibe;

    @Column(columnDefinition = "TEXT")
    private String observaciones;
}
