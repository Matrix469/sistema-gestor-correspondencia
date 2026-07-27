package com.infodf.correspondencia.modules.correspondencia.entrada.repository;

import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface EntradaRepository extends JpaRepository<CorrespondenciaEntrada, Long> {

    /** Bandeja de R5: entradas de las áreas del usuario en los estados indicados (usa idx_entrada_area_estado). */
    @Query("select e from CorrespondenciaEntrada e where e.area.id in :areaIds and e.estado in :estados order by e.fechaRecepcion desc")
    List<CorrespondenciaEntrada> findByAreaDestinatariaIdInAndEstadoIn(@Param("areaIds") Collection<Integer> areaIds,
                                                                      @Param("estados") Collection<String> estados);

    /** HU06 — Conteo de entradas agrupado por estado (dashboard). */
    @Query("select e.estado, count(e) from CorrespondenciaEntrada e group by e.estado")
    List<Object[]> contarPorEstado();

    /** HU06 — Conteo de entradas agrupado por estado, filtrado por áreas (bandeja R5). */
    @Query("select e.estado, count(e) from CorrespondenciaEntrada e where e.area.id in :areaIds group by e.estado")
    List<Object[]> contarPorEstadoByAreaIds(@Param("areaIds") Collection<Integer> areaIds);

    /** HU08 — Consulta pública por folio (acceso ciudadano vía QR). */
    Optional<CorrespondenciaEntrada> findByFolio(String folio);
}
