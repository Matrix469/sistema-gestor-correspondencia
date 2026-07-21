-- =============================================
-- V2__add_indexes.sql
-- Índices para búsquedas frecuentes y rendimiento
-- =============================================

-- Índices para password_reset_tokens
-- (token ya es UNIQUE en V1 → tiene índice implícito; aquí solo user_id)
CREATE INDEX IF NOT EXISTS idx_reset_user
    ON password_reset_tokens(user_id);

-- Índices para correspondencia de entrada
-- (folio ya es UNIQUE en V1 → índice implícito, no se duplica)
CREATE INDEX IF NOT EXISTS idx_entrada_area_estado
    ON correspondencia_entrada(area_destinataria_id, estado);
CREATE INDEX IF NOT EXISTS idx_entrada_fecha
    ON correspondencia_entrada(fecha_recepcion);
CREATE INDEX IF NOT EXISTS idx_entrada_area_fecha
    ON correspondencia_entrada(area_destinataria_id, fecha_recepcion);

-- Índices para correspondencia de salida
-- (numero_control ya es UNIQUE en V1 → índice implícito, no se duplica)
CREATE INDEX IF NOT EXISTS idx_salida_estado_area
    ON correspondencia_salida(estado, area_remitente_id);
CREATE INDEX IF NOT EXISTS idx_salida_fecha_registro
    ON correspondencia_salida(fecha_registro);
CREATE INDEX IF NOT EXISTS idx_salida_estado_fecha
    ON correspondencia_salida(estado, fecha_registro);
-- Trazabilidad: buscar qué salidas responden a una entrada
CREATE INDEX IF NOT EXISTS idx_salida_entrada_origen
    ON correspondencia_salida(entrada_origen_id);

-- Índices para auditoría
CREATE INDEX IF NOT EXISTS idx_audit_user
    ON audit_logs(user_id, created_at);

-- Índices para envíos y rutas
CREATE INDEX IF NOT EXISTS idx_envios_rutas_salida
    ON envios_rutas(correspondencia_salida_id);
CREATE INDEX IF NOT EXISTS idx_envios_paqueteria_salida
    ON envios_por_paqueteria(correspondencia_salida_id);

-- Índices para acuses y devoluciones
CREATE INDEX IF NOT EXISTS idx_acuses_salida
    ON acuses_recibo(correspondencia_salida_id);
CREATE INDEX IF NOT EXISTS idx_devoluciones_salida
    ON devoluciones(correspondencia_salida_id);

-- Índice para notificaciones (bandeja no leída por área)
CREATE INDEX IF NOT EXISTS idx_notificaciones_area_leido
    ON notificaciones_entrada(area_id, leido);
