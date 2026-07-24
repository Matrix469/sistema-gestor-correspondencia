package com.infodf.correspondencia.modules.catalogo.repository;

import com.infodf.correspondencia.modules.catalogo.model.Serie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface SerieRepository extends JpaRepository<Serie, Integer> {

    boolean existsByCodigo(String codigo);

    boolean existsByCodigoAndIdNot(String codigo, Integer id);

    /** Lista series trayendo el área en una sola consulta (evita N+1). */
    @Query("SELECT s FROM Serie s LEFT JOIN FETCH s.area")
    List<Serie> findAllWithArea();

    /** HU06 — Conteo de series activas (dashboard). */
    long countByActivaTrue();
}
