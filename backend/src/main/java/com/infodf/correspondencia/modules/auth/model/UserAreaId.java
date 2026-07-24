package com.infodf.correspondencia.modules.auth.model;

import jakarta.persistence.Embeddable;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.io.Serializable;

/** Clave compuesta de {@link UserArea} (user_id + area_id), ambas INTEGER (tablas maestras). */
@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserAreaId implements Serializable {
    private Integer userId;
    private Integer areaId;
}
