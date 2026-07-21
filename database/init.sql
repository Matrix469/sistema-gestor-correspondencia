-- init.sql
-- Script de inicialización para el contenedor PostgreSQL 16 de Docker
-- (montado en /docker-entrypoint-initdb.d/ vía docker-compose.yml).
-- Se ejecuta SOLO en el primer arranque del contenedor (volume vacío).
--
-- Rol de cada archivo en el plan de BD:
--   • init.sql            → crea extensiones base (este archivo).
--   • V1__initial_schema  → esquema completo (tablas, triggers de foliación, seeds).
--   • V2__add_indexes     → índices secundarios.
-- V1 y V2 los aplica FLYWAY al arrancar el backend (NO Hibernate ddl-auto).
--
-- Las extensiones se repiten en V1 con IF NOT EXISTS como defensa (idempotentes).

-- Extensiones requeridas por el esquema
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
