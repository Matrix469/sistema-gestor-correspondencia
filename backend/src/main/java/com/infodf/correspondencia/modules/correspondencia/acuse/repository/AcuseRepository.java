package com.infodf.correspondencia.modules.correspondencia.acuse.repository;

import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AcuseRepository extends JpaRepository<AcuseRecibo, Long> {

    /** HU13 — Acuses con la salida en ACUSE_RECIBIDO (pendientes de entregar al área). */
    @Query("select a from AcuseRecibo a join fetch a.correspondenciaSalida s " +
            "where s.estado = 'ACUSE_RECIBIDO' order by a.fechaRecepcionAcuse desc")
    List<AcuseRecibo> findPendientesEntrega();
}
