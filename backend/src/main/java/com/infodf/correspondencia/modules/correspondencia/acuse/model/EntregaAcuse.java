package com.infodf.correspondencia.modules.correspondencia.acuse.model;

import com.infodf.correspondencia.shared.enums.TipoEnvio;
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
@Table(name = "entregas_acuse")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EntregaAcuse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long envioId;
    private String entregadoA;

    @Enumerated(EnumType.STRING)
    private TipoEnvio tipoEnvio;

    private LocalDateTime entregadoEn;
}
