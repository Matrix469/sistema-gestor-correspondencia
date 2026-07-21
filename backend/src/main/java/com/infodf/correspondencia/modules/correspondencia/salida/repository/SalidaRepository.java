package com.infodf.correspondencia.modules.correspondencia.salida.repository;

import com.infodf.correspondencia.modules.correspondencia.salida.model.CorrespondenciaSalida;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalidaRepository extends JpaRepository<CorrespondenciaSalida, Long> {
}
