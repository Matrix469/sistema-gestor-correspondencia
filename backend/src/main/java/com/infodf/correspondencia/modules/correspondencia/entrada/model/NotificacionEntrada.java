package com.infodf.correspondencia.modules.correspondencia.entrada.model;

import com.infodf.correspondencia.modules.catalogo.model.Area;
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
 * Notificación de una entrada al área destinataria (Paso 1 de HU11). Tabla {@code notificaciones_entrada}.
 */
@Entity
@Table(name = "notificaciones_entrada")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificacionEntrada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_id")
    private CorrespondenciaEntrada correspondencia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "area_id")
    private Area area;

    /** VARCHAR con CHECK en BD: EMAIL | PUSH | AMBOS. */
    @Column
    @Builder.Default
    private String tipo = "EMAIL";

    @Column(name = "enviado_at")
    private LocalDateTime enviadoAt;

    @Column
    @Builder.Default
    private boolean leido = false;

    @Column(name = "leido_at")
    private LocalDateTime leidoAt;
}
