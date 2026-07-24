package com.infodf.correspondencia.modules.correspondencia.entrada.repository;

import com.infodf.correspondencia.modules.correspondencia.entrada.model.NotificacionEntrada;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NotificacionEntradaRepository extends JpaRepository<NotificacionEntrada, Long> {

    List<NotificacionEntrada> findByCorrespondenciaIdOrderByEnviadoAtDesc(Long correspondenciaId);
}
