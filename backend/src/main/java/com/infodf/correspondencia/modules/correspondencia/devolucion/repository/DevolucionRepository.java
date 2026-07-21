package com.infodf.correspondencia.modules.correspondencia.devolucion.repository;

import com.infodf.correspondencia.modules.correspondencia.devolucion.model.Devolucion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DevolucionRepository extends JpaRepository<Devolucion, Long> {
}
