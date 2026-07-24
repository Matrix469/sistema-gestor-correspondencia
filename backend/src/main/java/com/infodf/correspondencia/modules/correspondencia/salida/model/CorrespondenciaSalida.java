package com.infodf.correspondencia.modules.correspondencia.salida.model;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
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
 * Entidad alineada 1:1 con la tabla {@code correspondencia_salida} del esquema V1.
 * El folio se llama {@code numero_control} y lo genera el trigger {@code trg_folio_salida}
 * (BEFORE INSERT) con formato SAL-2026-000001.
 */
@Entity
@Table(name = "correspondencia_salida")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CorrespondenciaSalida {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Generado por el trigger trg_folio_salida → SAL-2026-000001. */
    @Column(name = "numero_control", insertable = false, updatable = false)
    private String numeroControl;

    /** Trazabilidad: salida que responde a una entrada (nullable). */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "entrada_origen_id")
    private CorrespondenciaEntrada entradaOrigen;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "area_remitente_id")
    private Area areaRemitente;

    @Column(name = "usuario_solicitante_id")
    private Integer usuarioSolicitanteId;

    @Column(name = "destinatario_nombre", nullable = false)
    private String destinatarioNombre;

    @Column(name = "destinatario_cargo")
    private String destinatarioCargo;

    @Column(name = "destinatario_institucion")
    private String destinatarioInstitucion;

    @Column(name = "destinatario_domicilio_completo", nullable = false)
    private String destinatarioDomicilioCompleto;

    @Column(name = "destinatario_telefono")
    private String destinatarioTelefono;

    @Column(name = "destinatario_email")
    private String destinatarioEmail;

    @Column(name = "tipo_documento", nullable = false)
    private String tipoDocumento;

    @Column(name = "numero_oficio")
    private String numeroOficio;

    @Column(nullable = false)
    private String asunto;

    @Column(name = "numero_fojas")
    private Integer numeroFojas;

    @Column(name = "anexos_descripcion", columnDefinition = "TEXT")
    private String anexosDescripcion;

    @Column(name = "paquete_separado")
    @Builder.Default
    private boolean paqueteSeparado = false;

    @Column
    @Builder.Default
    private boolean urgente = false;

    @Column(name = "urgente_justificacion", columnDefinition = "TEXT")
    private String urgenteJustificacion;

    /** FK a users.id (INTEGER en BD). */
    @Column(name = "urgente_autorizado_por")
    private Integer urgenteAutorizadoPorId;

    @Column(name = "urgente_autorizado_en")
    private LocalDateTime urgenteAutorizadoEn;

    /** VARCHAR con CHECK en BD: PENDIENTE | EN_RUTA | ENTREGADO | ACUSE_RECIBIDO | CICLO_CERRADO | NO_ENTREGADO. */
    @Column
    @Builder.Default
    private String estado = "PENDIENTE";

    /** VARCHAR con CHECK en BD: MENSAJERO_INTERNO | PAQUETERIA_PRIVADA | CORREOS_MEXICO. Nullable hasta HU10. */
    @Column(name = "via_despacho")
    private String viaDespacho;

    /** FK a users.id (INTEGER en BD). */
    @Column(name = "usuario_registro_id")
    private Integer usuarioRegistroId;

    @Column(name = "fecha_registro")
    private LocalDateTime fechaRegistro;

    @Column(name = "fecha_envio_programado")
    private LocalDate fechaEnvioProgramado;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;
}
