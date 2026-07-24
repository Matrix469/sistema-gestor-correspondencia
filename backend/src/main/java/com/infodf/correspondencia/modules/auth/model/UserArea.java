package com.infodf.correspondencia.modules.auth.model;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Asignación users ↔ areas (bandeja R5). Tabla {@code user_areas}.
 * Espejo de {@link UserRole} pero sin auditoría (la tabla V1 no tiene columnas extra).
 * PK compuesta vía {@link EmbeddedId} + {@link MapsId}.
 */
@Entity
@Table(name = "user_areas")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserArea {

    @EmbeddedId
    @Builder.Default
    private UserAreaId id = new UserAreaId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("userId")
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.EAGER)
    @MapsId("areaId")
    @JoinColumn(name = "area_id")
    private Area area;
}
