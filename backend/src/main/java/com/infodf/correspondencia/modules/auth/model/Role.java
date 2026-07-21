package com.infodf.correspondencia.modules.auth.model;

import com.infodf.correspondencia.shared.enums.Rol;
import jakarta.persistence.Column;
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

@Entity
@Table(name = "roles")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Role {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    /** Guardamos el enum (R1..R5); la columna {@code name} lo persiste como string. */
    @Column(name = "name", nullable = false, unique = true, length = 30)
    @Enumerated(EnumType.STRING)
    private Rol name;

    @Column(length = 100)
    private String description;
}
