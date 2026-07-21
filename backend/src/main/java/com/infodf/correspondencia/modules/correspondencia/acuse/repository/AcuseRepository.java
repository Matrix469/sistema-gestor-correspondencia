package com.infodf.correspondencia.modules.correspondencia.acuse.repository;

import com.infodf.correspondencia.modules.correspondencia.acuse.model.AcuseRecibo;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AcuseRepository extends JpaRepository<AcuseRecibo, Long> {
}
