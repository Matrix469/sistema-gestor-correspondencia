-- =============================================
-- V1__initial_schema.sql
-- SISTEMA GESTOR DE CORRESPONDENCIA
-- BASE DE DATOS POSTGRESQL 16
-- Esquema completo con correcciones aprobadas
-- =============================================

-- 1. EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================
-- SECUENCIAS PARA FOLIOS AUTOMÁTICOS
-- =============================================
CREATE SEQUENCE IF NOT EXISTS entrada_folio_seq START 1 INCREMENT 1;
CREATE SEQUENCE IF NOT EXISTS salida_folio_seq  START 1 INCREMENT 1;

-- =============================================
-- TABLA: ROLES (Catálogo RBAC)
-- =============================================
CREATE TABLE roles (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(30) UNIQUE NOT NULL,
    description VARCHAR(100)
);

COMMENT ON TABLE roles IS 'Roles del sistema (RBAC): R1-R5';

-- =============================================
-- TABLA: USUARIOS
-- Correcciones: username VARCHAR(30), regex sin escapes
-- =============================================
CREATE TABLE users (
    id              SERIAL PRIMARY KEY,
    username        VARCHAR(30) UNIQUE NOT NULL
                        CHECK (username ~ '^[a-z0-9_]+$'),
    password_hash   VARCHAR(255) NOT NULL,
    email           VARCHAR(100) UNIQUE NOT NULL,
    first_name      VARCHAR(50) NOT NULL,
    last_name       VARCHAR(50) NOT NULL,
    phone           VARCHAR(20),
    status          VARCHAR(20) DEFAULT 'ACTIVE'
                        CHECK (status IN ('ACTIVE', 'BLOCKED', 'INACTIVE')),
    failed_attempts INTEGER DEFAULT 0,
    blocked_until   TIMESTAMP,
    last_login      TIMESTAMP,
    created_at      TIMESTAMP DEFAULT NOW(),
    updated_at      TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE users IS 'Usuarios del sistema';

-- =============================================
-- TABLA: USER_ROLES (Relación N:M)
-- =============================================
CREATE TABLE user_roles (
    user_id     INTEGER REFERENCES users(id) ON DELETE CASCADE,
    role_id     INTEGER REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT NOW(),
    assigned_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    PRIMARY KEY (user_id, role_id)
);

COMMENT ON TABLE user_roles IS 'Asignación de roles a usuarios (soporta multi-rol)';

-- =============================================
-- TABLA: PASSWORD RESET TOKENS (H3)
-- =============================================
CREATE TABLE password_reset_tokens (
    id         SERIAL PRIMARY KEY,
    user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
    token      VARCHAR(255) UNIQUE NOT NULL,
    expiry     TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE password_reset_tokens IS 'Tokens para recuperación de contraseña';

-- =============================================
-- TABLA: ÁREAS (Unidades Administrativas)
-- =============================================
CREATE TABLE areas (
    id             SERIAL PRIMARY KEY,
    code           VARCHAR(20) UNIQUE NOT NULL,
    name           VARCHAR(100) NOT NULL,
    parent_area_id INTEGER REFERENCES areas(id) ON DELETE SET NULL,
    active         BOOLEAN DEFAULT TRUE,
    created_at     TIMESTAMP DEFAULT NOW(),
    updated_at     TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE areas IS 'Catálogo de áreas internas de la institución';

-- =============================================
-- TABLA: USER_AREAS (Relación N:M usuarios ↔ áreas)
-- NUEVA: necesaria para la bandeja de entrada de R5
-- =============================================
CREATE TABLE user_areas (
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    area_id INTEGER REFERENCES areas(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, area_id)
);

COMMENT ON TABLE user_areas IS 'Asignación de usuarios a áreas (bandeja R5)';

-- =============================================
-- TABLA: SERIES DOCUMENTALES (H7)
-- =============================================
CREATE TABLE series (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(20) UNIQUE NOT NULL,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    area_id     INTEGER REFERENCES areas(id) ON DELETE CASCADE,
    active      BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE series IS 'Catálogo de Series (Cuadro de Clasificación Archivística)';

-- =============================================
-- TABLA: SUBSERIES (H7)
-- =============================================
CREATE TABLE subseries (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(20) UNIQUE NOT NULL,
    name        VARCHAR(100) NOT NULL,
    description TEXT,
    series_id   INTEGER REFERENCES series(id) ON DELETE CASCADE,
    active      BOOLEAN DEFAULT TRUE,
    created_at  TIMESTAMP DEFAULT NOW(),
    updated_at  TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE subseries IS 'Catálogo de Subseries anidadas dentro de Series';

-- =============================================
-- TABLA: CORRESPONDENCIA DE ENTRADA (H8)
-- =============================================
CREATE TABLE correspondencia_entrada (
    id                     BIGSERIAL PRIMARY KEY,
    folio                  VARCHAR(20) UNIQUE NOT NULL,
    fecha_recepcion        TIMESTAMP DEFAULT NOW(),
    tipo_documento         VARCHAR(50) NOT NULL,
    remitente_nombre       VARCHAR(100) NOT NULL,
    remitente_institucion  VARCHAR(100),
    remitente_cargo        VARCHAR(100),
    remitente_domicilio    TEXT,
    remitente_telefono     VARCHAR(20),
    remitente_email        VARCHAR(100),
    area_destinataria_id   INTEGER REFERENCES areas(id) ON DELETE RESTRICT,
    subserie_id            INTEGER REFERENCES subseries(id) ON DELETE RESTRICT,
    asunto                 VARCHAR(200) NOT NULL,
    numero_fojas           INTEGER,
    anexos_descripcion     TEXT,
    anexos_soporte         VARCHAR(20)
                               CHECK (anexos_soporte IN ('FISICO', 'DIGITAL', 'AMBOS')),
    confidencial           BOOLEAN DEFAULT FALSE,
    urgente                BOOLEAN DEFAULT FALSE,
    estado                 VARCHAR(30) DEFAULT 'REGISTRADA'
                               CHECK (estado IN ('REGISTRADA', 'NOTIFICADA', 'RECOGIDA', 'EN_TRAMITE', 'CERRADA')),
    usuario_registro_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    acuse_impreso_url      VARCHAR(255),
    created_at             TIMESTAMP DEFAULT NOW(),
    updated_at             TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE correspondencia_entrada IS 'Documentos recibidos del exterior (Paso 1 del flujo)';

-- =============================================
-- TABLA: NOTIFICACIONES DE ENTRADA (H11)
-- =============================================
CREATE TABLE notificaciones_entrada (
    id                  BIGSERIAL PRIMARY KEY,
    correspondencia_id  BIGINT REFERENCES correspondencia_entrada(id) ON DELETE CASCADE,
    area_id             INTEGER REFERENCES areas(id) ON DELETE SET NULL,
    tipo                VARCHAR(20) DEFAULT 'EMAIL'
                            CHECK (tipo IN ('EMAIL', 'PUSH', 'AMBOS')),
    enviado_at          TIMESTAMP DEFAULT NOW(),
    leido               BOOLEAN DEFAULT FALSE,
    leido_at            TIMESTAMP
);

COMMENT ON TABLE notificaciones_entrada IS 'Log de notificaciones enviadas a áreas (Paso 1)';

-- =============================================
-- TABLA: RECEPCIÓN FÍSICA POR ÁREA (H11)
-- =============================================
CREATE TABLE recepcion_entrada (
    id                       BIGSERIAL PRIMARY KEY,
    correspondencia_id       BIGINT REFERENCES correspondencia_entrada(id) ON DELETE CASCADE,
    area_usuario_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
    fecha_recepcion_fisica   TIMESTAMP DEFAULT NOW(),
    firma_digital            TEXT,
    observaciones            TEXT
);

COMMENT ON TABLE recepcion_entrada IS 'Confirmación de recogida física por el área (Paso 2)';

-- =============================================
-- TABLA: CORRESPONDENCIA DE SALIDA (H9)
-- Corrección: se agrega entrada_origen_id para trazabilidad
-- =============================================
CREATE TABLE correspondencia_salida (
    id                            BIGSERIAL PRIMARY KEY,
    numero_control                VARCHAR(30) UNIQUE NOT NULL,
    entrada_origen_id             BIGINT REFERENCES correspondencia_entrada(id) ON DELETE SET NULL,
    area_remitente_id             INTEGER REFERENCES areas(id) ON DELETE RESTRICT,
    usuario_solicitante_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
    destinatario_nombre           VARCHAR(100) NOT NULL,
    destinatario_cargo            VARCHAR(100),
    destinatario_institucion      VARCHAR(100),
    destinatario_domicilio_completo TEXT NOT NULL,
    destinatario_telefono         VARCHAR(20),
    destinatario_email            VARCHAR(100),
    tipo_documento                VARCHAR(50) NOT NULL,
    numero_oficio                 VARCHAR(50),
    asunto                        VARCHAR(200) NOT NULL,
    numero_fojas                  INTEGER,
    anexos_descripcion            TEXT,
    paquete_separado              BOOLEAN DEFAULT FALSE,
    urgente                       BOOLEAN DEFAULT FALSE,
    urgente_justificacion         TEXT,
    urgente_autorizado_por        INTEGER REFERENCES users(id) ON DELETE SET NULL,
    urgente_autorizado_en         TIMESTAMP,
    estado                        VARCHAR(30) DEFAULT 'PENDIENTE'
                                      CHECK (estado IN ('PENDIENTE', 'EN_RUTA', 'ENTREGADO', 'ACUSE_RECIBIDO', 'CICLO_CERRADO', 'NO_ENTREGADO')),
    via_despacho                  VARCHAR(30)
                                      CHECK (via_despacho IN ('MENSAJERO_INTERNO', 'PAQUETERIA_PRIVADA', 'CORREOS_MEXICO')),
    usuario_registro_id           INTEGER REFERENCES users(id) ON DELETE SET NULL,
    fecha_registro                TIMESTAMP DEFAULT NOW(),
    fecha_envio_programado        DATE,
    created_at                    TIMESTAMP DEFAULT NOW(),
    updated_at                    TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE correspondencia_salida IS 'Documentos enviados al exterior (Paso 3). entrada_origen_id enlaza con la entrada que originó la respuesta';

-- =============================================
-- TABLA: ENVÍOS Y RUTAS (H10)
-- =============================================
CREATE TABLE envios_rutas (
    id                         BIGSERIAL PRIMARY KEY,
    correspondencia_salida_id  BIGINT REFERENCES correspondencia_salida(id) ON DELETE CASCADE,
    supervisor_id              INTEGER REFERENCES users(id) ON DELETE SET NULL,
    mensajero_nombre           VARCHAR(100),
    fecha_asignacion           TIMESTAMP DEFAULT NOW(),
    fecha_entrega_programada   DATE,
    fecha_entrega_real         TIMESTAMP,
    lista_envio_generada       BOOLEAN DEFAULT FALSE,
    lista_envio_url            VARCHAR(255),
    observaciones              TEXT
);

COMMENT ON TABLE envios_rutas IS 'Asignación de rutas a mensajeros (Paso 4)';

-- =============================================
-- TABLA: ENVÍOS POR PAQUETERÍA (H10)
-- =============================================
CREATE TABLE envios_por_paqueteria (
    id                         BIGSERIAL PRIMARY KEY,
    correspondencia_salida_id  BIGINT REFERENCES correspondencia_salida(id) ON DELETE CASCADE,
    empresa                    VARCHAR(100),
    numero_guia                VARCHAR(50),
    fecha_envio                TIMESTAMP,
    costo                      DECIMAL(10, 2)
);

COMMENT ON TABLE envios_por_paqueteria IS 'Registro de guías para correos/paquetería privada';

-- =============================================
-- TABLA: ACUSES DE RECIBO (H12)
-- Corrección: se elimina CICLO_CERRADO (fuente de verdad = salida)
-- =============================================
CREATE TABLE acuses_recibo (
    id                           BIGSERIAL PRIMARY KEY,
    correspondencia_salida_id    BIGINT REFERENCES correspondencia_salida(id) ON DELETE CASCADE,
    fecha_recepcion_acuse        TIMESTAMP DEFAULT NOW(),
    usuario_registro_id          INTEGER REFERENCES users(id) ON DELETE SET NULL,
    fecha_entrega_destinatario   DATE,
    nombre_quien_recibio         VARCHAR(100),
    firma_digitalizada_url       VARCHAR(255),
    observaciones                TEXT,
    estado                       VARCHAR(20) DEFAULT 'RECIBIDO'
                                     CHECK (estado IN ('RECIBIDO', 'ENTREGADO_AREA'))
);

COMMENT ON TABLE acuses_recibo IS 'Acuses firmados que regresan a la UC (Paso 6). Estado CICLO_CERRADO solo en correspondencia_salida';

-- =============================================
-- TABLA: ENTREGA DE ACUSES AL ÁREA (H13)
-- =============================================
CREATE TABLE entrega_acuses_area (
    id                       BIGSERIAL PRIMARY KEY,
    acuse_id                 BIGINT REFERENCES acuses_recibo(id) ON DELETE CASCADE,
    area_remitente_usuario_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    fecha_entrega            TIMESTAMP DEFAULT NOW(),
    firma_digital_recibe     TEXT,
    observaciones            TEXT
);

COMMENT ON TABLE entrega_acuses_area IS 'Registro de entrega del acuse al área remitente (Paso 7)';

-- =============================================
-- TABLA: DEVOLUCIONES / INCIDENCIAS (H14)
-- =============================================
CREATE TABLE devoluciones (
    id                         BIGSERIAL PRIMARY KEY,
    correspondencia_salida_id  BIGINT REFERENCES correspondencia_salida(id) ON DELETE CASCADE,
    motivo                     VARCHAR(50) NOT NULL
                                   CHECK (motivo IN ('DESTINATARIO_AUSENTE', 'DIRECCION_INCORRECTA', 'RECHAZADO', 'NO_LOCALIZADO', 'OTRO')),
    descripcion                TEXT,
    fecha_devolucion           TIMESTAMP DEFAULT NOW(),
    usuario_registro_id        INTEGER REFERENCES users(id) ON DELETE SET NULL,
    entregado_area_remitente   BOOLEAN DEFAULT FALSE,
    fecha_entrega_area         TIMESTAMP,
    observaciones              TEXT
);

COMMENT ON TABLE devoluciones IS 'Documentos que no pudieron entregarse (incidencias)';

-- =============================================
-- TABLA: CONFIGURACIÓN (Parámetros del sistema)
-- =============================================
CREATE TABLE configuracion (
    id          SERIAL PRIMARY KEY,
    clave       VARCHAR(50) UNIQUE NOT NULL,
    valor       TEXT,
    descripcion TEXT,
    updated_at  TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE configuracion IS 'Parámetros variables del sistema';

-- =============================================
-- TABLA: AUDITORÍA (Logs)
-- =============================================
CREATE TABLE audit_logs (
    id          BIGSERIAL PRIMARY KEY,
    user_id     INTEGER REFERENCES users(id) ON DELETE SET NULL,
    event_type  VARCHAR(50) NOT NULL,
    description TEXT,
    ip_address  INET,
    created_at  TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE audit_logs IS 'Historial de acciones de usuarios';

-- =============================================
-- TABLA: FOLIO_CONTROL (reinicio anual de folios)
-- =============================================
CREATE TABLE folio_control (
    tipo        VARCHAR(10) PRIMARY KEY,   -- 'ENTRADA' | 'SALIDA'
    anio_actual INTEGER NOT NULL
);

COMMENT ON TABLE folio_control IS 'Control del año vigente para el reinicio anual de folios (ENTRADA/SALIDA)';

-- =============================================
-- FUNCIÓN Y TRIGGERS: updated_at automático
-- Corrección: delimitadores $$ incluidos
-- =============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at
    BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_areas_updated_at
    BEFORE UPDATE ON areas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_series_updated_at
    BEFORE UPDATE ON series FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_subseries_updated_at
    BEFORE UPDATE ON subseries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_entrada_updated_at
    BEFORE UPDATE ON correspondencia_entrada FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_salida_updated_at
    BEFORE UPDATE ON correspondencia_salida FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER trigger_configuracion_updated_at
    BEFORE UPDATE ON configuracion FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================
-- FUNCIÓN Y TRIGGER: FOLIACIÓN AUTOMÁTICA (ENTRADA)
-- Genera folios tipo ENT-2026-000001, concurrente-safe
-- y con REINICIO ANUAL del consecutivo (1 cada 1 de enero).
-- =============================================
CREATE OR REPLACE FUNCTION generar_folio_entrada()
RETURNS TRIGGER AS $$
DECLARE
    seq_val INTEGER;
    v_anio  INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
    anio_bd INTEGER;
BEGIN
    -- Lock exclusivo por transacción: evita race condition en el cambio de año
    PERFORM pg_advisory_xact_lock(9001);  -- 9001 = ENTRADA

    SELECT anio_actual INTO anio_bd FROM folio_control WHERE tipo = 'ENTRADA';

    IF anio_bd IS NULL OR anio_bd <> v_anio THEN
        INSERT INTO folio_control (tipo, anio_actual) VALUES ('ENTRADA', v_anio)
        ON CONFLICT (tipo) DO UPDATE SET anio_actual = EXCLUDED.anio_actual;
        PERFORM setval('entrada_folio_seq', 1, false);  -- próximo nextval = 1
    END IF;

    seq_val := nextval('entrada_folio_seq');
    NEW.folio := 'ENT-' || v_anio::TEXT || '-' || lpad(seq_val::TEXT, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_folio_entrada
    BEFORE INSERT ON correspondencia_entrada
    FOR EACH ROW EXECUTE FUNCTION generar_folio_entrada();

-- =============================================
-- FUNCIÓN Y TRIGGER: FOLIACIÓN AUTOMÁTICA (SALIDA)
-- Genera números de control tipo SAL-2026-000001,
-- con REINICIO ANUAL del consecutivo.
-- =============================================
CREATE OR REPLACE FUNCTION generar_folio_salida()
RETURNS TRIGGER AS $$
DECLARE
    seq_val INTEGER;
    v_anio  INTEGER := EXTRACT(YEAR FROM NOW())::INTEGER;
    anio_bd INTEGER;
BEGIN
    PERFORM pg_advisory_xact_lock(9002);  -- 9002 = SALIDA

    SELECT anio_actual INTO anio_bd FROM folio_control WHERE tipo = 'SALIDA';

    IF anio_bd IS NULL OR anio_bd <> v_anio THEN
        INSERT INTO folio_control (tipo, anio_actual) VALUES ('SALIDA', v_anio)
        ON CONFLICT (tipo) DO UPDATE SET anio_actual = EXCLUDED.anio_actual;
        PERFORM setval('salida_folio_seq', 1, false);
    END IF;

    seq_val := nextval('salida_folio_seq');
    NEW.numero_control := 'SAL-' || v_anio::TEXT || '-' || lpad(seq_val::TEXT, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_folio_salida
    BEFORE INSERT ON correspondencia_salida
    FOR EACH ROW EXECUTE FUNCTION generar_folio_salida();

-- =============================================
-- DATOS INICIALES (SEEDS)
-- =============================================
INSERT INTO roles (name, description) VALUES
    ('R1', 'Administrador del Sistema'),
    ('R2', 'Coordinador de Archivos'),
    ('R3', 'Supervisor de Unidad de Correspondencia'),
    ('R4', 'Personal de Unidad de Correspondencia'),
    ('R5', 'Personal de Área')
ON CONFLICT (name) DO NOTHING;

INSERT INTO configuracion (clave, valor, descripcion) VALUES
    ('INTENTOS_FALLIDOS_MAX',       '5',     'Número de intentos fallidos antes de bloquear usuario'),
    ('TIEMPO_EXPIRACION_SESION_MIN', '30',   'Minutos de inactividad para expirar sesión'),
    ('HORA_CORTE_ENVIO',             '11:00', 'Hora límite para envíos del mismo día')
ON CONFLICT (clave) DO NOTHING;

-- Usuario administrador inicial (descomentar y generar hash BCrypt real).
-- Usa subqueries para no depender de IDs fijos.
-- INSERT INTO users (username, password_hash, email, first_name, last_name, status)
-- VALUES ('admin', '$2a$10$<hash_generado>', 'admin@instituto.gob.mx', 'Admin', 'Principal', 'ACTIVE');
-- INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES
--     ((SELECT id FROM users    WHERE username = 'admin'),
--      (SELECT id FROM roles    WHERE name     = 'R1'),
--      (SELECT id FROM users    WHERE username = 'admin'));
