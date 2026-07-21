package com.infodf.correspondencia.modules.correspondencia.entrada.model;

import com.infodf.correspondencia.shared.enums.EstadoDocumento;
import com.infodf.correspondencia.shared.enums.TipoDocumento;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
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

    private String folio; // Asignado por trigger PostgreSQL BEFORE INSERT (foliación anual).

    @Enumerated(EnumType.STRING)
    private TipoDocumento tipoDocumento;

    private String remitente;
    private String asunto;

    @Enumerated(EnumType.STRING)
    private EstadoDocumento estado;

    private String areaDestino;
    private LocalDateTime recibidoEn;
}
