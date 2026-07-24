package com.infodf.correspondencia.modules.auth.repository;

import com.infodf.correspondencia.modules.auth.model.UserRole;
import com.infodf.correspondencia.modules.auth.model.UserRoleId;
import com.infodf.correspondencia.shared.enums.Rol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRoleRepository extends JpaRepository<UserRole, UserRoleId> {

    /** Borrado bulk de los roles de un usuario (para reemplazo limpio en HU05). */
    @Modifying
    @Query("delete from UserRole ur where ur.user.id = :userId")
    void deleteByUserId(@Param("userId") Integer userId);

    /** Cuenta cuántas filas user_roles tienen el rol indicado = # de usuarios con ese rol. */
    long countByRole_Name(Rol name);
}
