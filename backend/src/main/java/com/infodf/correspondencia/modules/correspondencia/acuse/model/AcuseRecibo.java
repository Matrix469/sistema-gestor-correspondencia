package com.infodf.correspondencia.modules.correspondencia.acuse.model;

import jakarta.persistence.Entity;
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
@Table(name = "acuses_recibo")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AcuseRecibo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long correspondenciaId; // Referencia a entrada o salida.
    private String recibidoPor;
    private LocalDateTime recibidoEn;
    private String firmaHash;
}
