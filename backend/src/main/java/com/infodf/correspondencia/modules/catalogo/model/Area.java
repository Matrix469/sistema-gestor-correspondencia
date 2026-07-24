package com.infodf.correspondencia.modules.catalogo.model;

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

@Entity
@Table(name = "areas")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Area {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "code", nullable = false, length = 20, unique = true)
    private String codigo;

    @Column(name = "name", nullable = false, length = 100)
    private String nombre;

    @ManyToOne
    @JoinColumn(name = "parent_area_id")
    private Area areaPadre;

    @Column(name = "active")
    @Builder.Default
    private boolean activa = true;
}
