package com.infodf.correspondencia.modules.correspondencia.acuse.model;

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

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Acuse firmado que regresa a la UC (HU12). Tabla {@code acuses_recibo}.
 */
@Entity
@Table(name = "acuses_recibo")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcuseRecibo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "correspondencia_salida_id")
    private CorrespondenciaSalida correspondenciaSalida;

    @Column(name = "fecha_recepcion_acuse")
    private LocalDateTime fechaRecepcionAcuse;

    /** FK a users.id (INTEGER en BD). */
    @Column(name = "usuario_registro_id")
    private Integer usuarioRegistroId;

    @Column(name = "fecha_entrega_destinatario")
    private LocalDate fechaEntregaDestinatario;

    @Column(name = "nombre_quien_recibio")
    private String nombreQuienRecibio;

    @Column(name = "firma_digitalizada_url")
    private String firmaDigitalizadaUrl;

    @Column(columnDefinition = "TEXT")
    private String observaciones;

    /** VARCHAR con CHECK en BD: RECIBIDO | ENTREGADO_AREA. */
    @Column
    @Builder.Default
    private String estado = "RECIBIDO";
}
