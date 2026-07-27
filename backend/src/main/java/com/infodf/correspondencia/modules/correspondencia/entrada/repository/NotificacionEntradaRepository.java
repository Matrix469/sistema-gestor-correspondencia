package com.infodf.correspondencia.modules.correspondencia.entrada.repository;

import com.infodf.correspondencia.modules.correspondencia.entrada.model.NotificacionEntrada;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface NotificacionEntradaRepository extends JpaRepository<NotificacionEntrada, Long> {

    List<NotificacionEntrada> findByCorrespondenciaIdOrderByEnviadoAtDesc(Long correspondenciaId);

    /** HU11 (SLA): notificaciones de varias correspondencias en un solo query (evita N+1 en la bandeja). */
    List<NotificacionEntrada> findByCorrespondenciaIdIn(Collection<Long> ids);
}
