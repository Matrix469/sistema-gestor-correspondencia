package com.infodf.correspondencia.modules.catalogo.repository;

import com.infodf.correspondencia.modules.catalogo.model.Subserie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SubserieRepository extends JpaRepository<Subserie, Integer> {

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Integer id);

    List<Subserie> findBySerieIdAndActivaTrue(Integer serieId);

    long countBySerieIdAndActivaTrue(Integer serieId);

    /** HU06 — Conteo total de subseries activas (dashboard). */
    long countByActivaTrue();
}
