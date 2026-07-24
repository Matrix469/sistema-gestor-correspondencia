package com.infodf.correspondencia.modules.correspondencia.entrada.repository;

import com.infodf.correspondencia.modules.correspondencia.entrada.model.RecepcionEntrada;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RecepcionEntradaRepository extends JpaRepository<RecepcionEntrada, Long> {

    /** Guard anti-doble recepción (race). */
    boolean existsByCorrespondenciaId(Long correspondenciaId);
}
