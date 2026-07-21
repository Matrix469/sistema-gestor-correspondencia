package com.infodf.correspondencia.modules.auth.repository;

import com.infodf.correspondencia.modules.auth.model.Role;
import com.infodf.correspondencia.shared.enums.Rol;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface RoleRepository extends JpaRepository<Role, Integer> {

    List<Role> findByNameIn(Collection<Rol> nombres);
}
