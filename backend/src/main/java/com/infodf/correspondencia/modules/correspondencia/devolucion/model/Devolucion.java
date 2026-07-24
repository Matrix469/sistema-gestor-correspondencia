package com.infodf.correspondencia.modules.correspondencia.devolucion.model;

import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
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
 * Documento no entregado / incidencia (HU13). Tabla {@code devoluciones}.
 */
@Entity
@Table(name = "devoluciones")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Devolucion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_salida_id")
    private CorrespondenciaSalida correspondenciaSalida;

    /** VARCHAR(50) con CHECK en BD: DESTINATARIO_AUSENTE | DIRECCION_INCORRECTA | RECHAZADO | NO_LOCALIZADO | OTRO. */
    @Column(nullable = false)
    private String motivo;

    @Column(columnDefinition = "TEXT")
    private String descripcion;

    @Column(name = "fecha_devolucion")
    private LocalDateTime fechaDevolucion;

    /** FK a users.id (INTEGER en BD). */
    @Column(name = "usuario_registro_id")
    private Integer usuarioRegistroId;

    @Column(name = "entregado_area_remitente")
    @Builder.Default
    private boolean entregadoAreaRemitente = false;

    @Column(name = "fecha_entrega_area")
    private LocalDateTime fechaEntregaArea;

    @Column(columnDefinition = "TEXT")
    private String observaciones;
}
