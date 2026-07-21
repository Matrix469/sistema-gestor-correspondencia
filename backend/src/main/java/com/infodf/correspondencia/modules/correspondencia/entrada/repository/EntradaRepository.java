package com.infodf.correspondencia.modules.correspondencia.entrada.repository;

import com.infodf.correspondencia.modules.correspondencia.entrada.model.CorrespondenciaEntrada;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EntradaRepository extends JpaRepository<CorrespondenciaEntrada, Long> {
}
