-- =============================================
-- V4__seed_user_areas.sql
-- Asignación de usuarios R5 a áreas (bandeja HU11).
--
-- Idempotente (ON CONFLICT DO NOTHING): no falla si la fila ya existe, ni en BDs
-- limpias donde los usuarios aún no existen (la cláusula WHERE filtra por username;
-- si el usuario no existe, el SELECT no retorna filas y no se inserta nada).
-- Los usuarios se crean vía la UI (HU05) con los usernames convencidos abajo.
--
-- Se aplica MANUALMENTE en DBeaver (como V1–V3; el proyecto no usa Flyway).
-- =============================================

-- R5 de la Dirección de Recursos Materiales y Servicios Generales (DRMSG).
INSERT INTO user_areas (user_id, area_id)
SELECT u.id, a.id
FROM users u
JOIN areas a ON a.code = 'DRMSG'
WHERE u.username = 'r5.drmsg'
ON CONFLICT DO NOTHING;

-- R5 de la Unidad de Transparencia (UT).
INSERT INTO user_areas (user_id, area_id)
SELECT u.id, a.id
FROM users u
JOIN areas a ON a.code = 'UT'
WHERE u.username = 'r5.ut'
ON CONFLICT DO NOTHING;
