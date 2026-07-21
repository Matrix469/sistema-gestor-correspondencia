package com.infodf.correspondencia.modules.correspondencia.devolucion.model;

import com.infodf.correspondencia.shared.enums.MotivoNoEntrega;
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
@Table(name = "devoluciones")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Devolucion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long correspondenciaId;
    private String motivoTexto;

    @Enumerated(EnumType.STRING)
    private MotivoNoEntrega motivo;

    private LocalDateTime devueltaEn;
}
