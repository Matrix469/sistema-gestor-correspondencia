package com.infodf.correspondencia.modules.correspondencia.entrada.model;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import com.infodf.correspondencia.modules.catalogo.model.Subserie;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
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

@Entity
@Table(name = "correspondencia_entrada")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CorrespondenciaEntrada {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Generado por el trigger trg_folio_entrada (BEFORE INSERT) → ENT-2026-000001. */
    @Column(name = "folio", insertable = false, updatable = false)
    private String folio;

    @Column(name = "tipo_documento", nullable = false)
    private String tipoDocumento;

    @Column(name = "remitente_nombre", nullable = false)
    private String remitenteNombre;

    @Column(name = "remitente_institucion")
    private String remitenteInstitucion;

    @Column(name = "remitente_cargo")
    private String remitenteCargo;

    @Column(name = "remitente_domicilio")
    private String remitenteDomicilio;

    @Column(name = "remitente_telefono")
    private String remitenteTelefono;

    @Column(name = "remitente_email")
    private String remitenteEmail;

    @ManyToOne
    @JoinColumn(name = "area_destinataria_id")
    private Area area;

    @ManyToOne
    @JoinColumn(name = "subserie_id")
    private Subserie subserie;

    @Column(nullable = false)
    private String asunto;

    @Column(name = "numero_fojas")
    private Integer numeroFojas;

    @Column(name = "anexos_descripcion", columnDefinition = "TEXT")
    private String anexosDescripcion;

    @Column(name = "anexos_soporte")
    private String anexosSoporte;

    @Column
    @Builder.Default
    private boolean confidencial = false;

    @Column
    @Builder.Default
    private boolean urgente = false;

    /** VARCHAR con CHECK en BD: REGISTRADA | NOTIFICADA | RECOGIDA | EN_TRAMITE | CERRADA. */
    @Column
    @Builder.Default
    private String estado = "REGISTRADA";

    @Column(name = "fecha_recepcion")
    private LocalDateTime fechaRecepcion;
}
