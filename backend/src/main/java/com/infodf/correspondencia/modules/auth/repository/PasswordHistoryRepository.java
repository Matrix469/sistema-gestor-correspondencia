package com.infodf.correspondencia.modules.auth.repository;

import com.infodf.correspondencia.modules.auth.model.PasswordHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PasswordHistoryRepository extends JpaRepository<PasswordHistory, Integer> {

    /** Últimas 3 contraseñas guardadas del usuario (para validar no-reutilización). */
    List<PasswordHistory> findTop3ByUserIdOrderByCreatedAtDesc(Integer userId);
}
