-- =============================================
-- V5__password_history.sql
-- Historial de contraseñas para HU03 (recuperación).
-- Permite validar que la nueva contraseña no repita las últimas 3 usadas.
-- Se aplica MANUALMENTE en DBeaver (como V1–V4; el proyecto no usa Flyway).
-- =============================================

CREATE TABLE password_history (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_password_history_user
    ON password_history(user_id, created_at DESC);
