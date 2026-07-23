package com.infodf.correspondencia.modules.catalogo.repository;

import com.infodf.correspondencia.modules.catalogo.model.Area;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AreaRepository extends JpaRepository<Area, Long> {

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);
}
