package com.infodf.correspondencia.modules.auth.repository;

import com.infodf.correspondencia.modules.auth.model.UserArea;
import com.infodf.correspondencia.modules.auth.model.UserAreaId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface UserAreaRepository extends JpaRepository<UserArea, UserAreaId> {

    /** IDs de áreas asignadas a un usuario (para la bandeja de R5). */
    @Query("select ua.id.areaId from UserArea ua where ua.id.userId = :userId")
    List<Integer> findAreaIdsByUserId(@Param("userId") Integer userId);
}
