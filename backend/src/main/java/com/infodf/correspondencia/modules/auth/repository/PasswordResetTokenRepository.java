package com.infodf.correspondencia.modules.auth.repository;

import com.infodf.correspondencia.modules.auth.model.PasswordResetToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Integer> {

    Optional<PasswordResetToken> findByToken(String token);

    /** Invalida tokens previos del usuario antes de emitir uno nuevo. */
    void deleteByUserId(Integer userId);
}
