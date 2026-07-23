-- =============================================
-- V3__seed_catalogo.sql
-- Datos semilla del Cuadro General de Clasificación Archivística (SIA)
-- Áreas, Series y Subseries de ejemplo para la HU07.
-- Idempotente: ejecutar manualmente en DBeaver (ON CONFLICT DO NOTHING).
-- Los FK se resuelven por subquery sobre 'code' (no se asumen IDs fijos).
-- =============================================

-- 1. ÁREAS (organigrama institucional)
INSERT INTO areas (code, name, parent_area_id, active) VALUES
    ('DG',    'Dirección General', NULL, TRUE),
    ('UC',    'Unidad Central de Correspondencia', NULL, TRUE),
    ('DRMSG', 'Departamento de Recursos Materiales y Servicios Generales', NULL, TRUE),
    ('UT',    'Unidad de Transparencia', NULL, TRUE),
    ('DJ',    'Unidad Jurídica', NULL, TRUE),
    ('DRH',   'Dirección de Recursos Humanos', NULL, TRUE),
    ('TI',    'Tecnologías de la Información', NULL, TRUE),
    ('ARCH',  'Archivo General', NULL, TRUE)
ON CONFLICT (code) DO NOTHING;

-- 2. SERIES documentales (asociadas a un área responsable)
INSERT INTO series (code, name, description, area_id, active)
SELECT s.code, s.name, s.description, a.id, TRUE
FROM (VALUES
    ('OFI',   'Oficios',                    'Documentos de carácter oficial enviados o recibidos.',   'UC'),
    ('SOL',   'Solicitudes de Información', 'Solicitudes de acceso a la información pública.',         'UT'),
    ('REV',   'Recursos de Revisión',       'Medios de impugnación ante negativas de información.',    'UT'),
    ('CONV',  'Convenios',                  'Instrumentos jurídicos de coordinación.',                 'DJ'),
    ('CIR',   'Circulares',                 'Comunicados de carácter normativo interno.',              'DG'),
    ('CONT',  'Contratos',                  'Contratos y pedidos de adquisiciones de bienes/servicios.','DRMSG'),
    ('CAP',   'Constancias de Capacitación','Documentación de formación del personal.',                'DRH'),
    ('EXP',   'Expedientes de Personal',    'Expedientes laborales del personal de la institución.',    'DRH')
) AS s(code, name, description, area_code)
JOIN areas a ON a.code = s.area_code
ON CONFLICT (code) DO NOTHING;

-- 3. SUBSERIES (anidadas en series)
INSERT INTO subseries (code, name, description, series_id, active)
SELECT ss.code, ss.name, ss.description, se.id, TRUE
FROM (VALUES
    ('OFI-SOL', 'Oficios de Solicitud',        'Oficios que solicitan algo a otra autoridad.',     'OFI'),
    ('OFI-RES', 'Oficios de Respuesta',        'Oficios que responden a un requerimiento.',        'OFI'),
    ('SOL-ACC', 'Solicitudes de Acceso',       'Peticiones ciudadanas de información.',            'SOL'),
    ('SOL-RES', 'Respuestas de Transparencia', 'Respuestas emitidas a las solicitudes de acceso.', 'SOL'),
    ('CONT-ADQ','Contratos de Adquisiciones',  'Contratos de compra de bienes y servicios.',       'CONT'),
    ('CONT-OBR','Contratos de Obra Pública',   'Contratos de ejecución de obra.',                  'CONT')
) AS ss(code, name, description, series_code)
JOIN series se ON se.code = ss.series_code
ON CONFLICT (code) DO NOTHING;
