package com.infodf.correspondencia.modules.correspondencia.salida.repository;

import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface SalidaRepository extends JpaRepository<CorrespondenciaSalida, Long> {

    /** HU06 — Conteo de salidas agrupado por estado (dashboard). */
    @Query("select s.estado, count(s) from CorrespondenciaSalida s group by s.estado")
    List<Object[]> contarPorEstado();

    /** HU06 — Conteo de salidas agrupado por estado, filtrado por áreas remitentes (bandeja R5). */
    @Query("select s.estado, count(s) from CorrespondenciaSalida s where s.areaRemitente.id in :areaIds group by s.estado")
    List<Object[]> contarPorEstadoByAreaRemitenteIds(@Param("areaIds") Collection<Integer> areaIds);

    /** HU10 — Salidas en un estado dado (para la ruta sugerida del día). */
    List<CorrespondenciaSalida> findByEstado(String estado);
}
