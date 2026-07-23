package com.infodf.correspondencia.modules.catalogo.repository;

import com.infodf.correspondencia.modules.catalogo.model.Subserie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubserieRepository extends JpaRepository<Subserie, Long> {

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Long id);

    List<Subserie> findBySerieIdAndActivaTrue(Long serieId);

    long countBySerieIdAndActivaTrue(Long serieId);
}
