package com.infodf.correspondencia.modules.correspondencia.salida.repository;

import com.infodf.correspondencia.modules.correspondencia.salida.model.Envio;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnvioRepository extends JpaRepository<Envio, Long> {
}
