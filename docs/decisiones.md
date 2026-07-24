# Decisiones de Diseño

## Arquitectura
- **Screaming Architecture / Module-Driven**: el layout refleja el dominio de correspondencia, no capas técnicas. Mapeo 1:1 entre módulos del backend y vistas del frontend.
- **Backend**: Spring Boot, paquete base `com.infodf.correspondencia`, separación `shared/` (transversal) + `modules/` (por dominio). Cada módulo sigue `controller → service → repository → model`, con `dto` y `mapper`.
- **Frontend**: React + Vite (pnpm), espejo de módulos bajo `src/modules/` y utilidades transversales en `src/shared/`.

## Integración de módulos (2026-07-16, actualizado 2026-07-24)
- **Bandeja** se integra dentro de **entrada** (endpoint `GET /api/correspondencia/entrada/bandeja`, DTO `BandejaItemResponse`). No existe módulo `bandeja/` separado.
- **Envío** se integra dentro de **salida** (modelos `EnvioRuta` y `EnvioPaqueteria` — tablas `envios_rutas` y `envios_por_paqueteria`; endpoints `POST /api/correspondencia/salida/{id}/ruta` y `/salida/{id}/paqueteria`). No existe módulo `envio/` separado. Los antiguos `Envio`/`Ruta` se eliminaron en el saneamiento Fase 0.

## Foliación
- La foliación consecutiva anual se delega a un **trigger PostgreSQL `BEFORE INSERT`** (atomicidad garantizada a nivel BD). La app no calcula folios.
- **Reinicio anual implementado (2026-07-21):** tabla `folio_control` + `pg_advisory_xact_lock` por tipo. El consecutivo vuelve a `000001` cada 1 de enero; `setval(seq, 1, false)` resetea la secuencia. La app nunca toca el folio.
  - Formatos: `ENT-2026-000001` (entrada), `SAL-2026-000001` (salida).
  - Locks advisory: `9001` = entrada, `9002` = salida (rango bigint arbitrario, sin colisión).

## Estado de los documentos de BD (2026-07-21)

| Archivo | Contenido | Estado |
|---|---|---|
| `database/init.sql` | Extensiones base (uuid-ossp, pgcrypto) para el contenedor Docker | ✅ |
| `db/migration/V1__initial_schema.sql` | 19 tablas + 2 triggers de foliación (con reinicio anual) + 7 triggers `updated_at` + seeds | ✅ |
| `db/migration/V2__add_indexes.sql` | 14 índices secundarios (los UNIQUE de folio/numero_control ya aportan índice implícito, no se duplican) | ✅ |
| `docker-compose.yml` | Solo PostgreSQL; credenciales externalizadas a `.env` | ✅ |

## Decisiones de integración (plan vigente)

### 1. Gestión del esquema — DECIDIDO: manual (DBeaver) + `ddl-auto=validate`
Los scripts V1/V2 se ejecutan **manualmente en DBeaver** contra la BD del contenedor Docker. Hibernate queda con `ddl-auto=validate` (verifica entity↔tabla sin alterar el esquema), de modo que el esquema bien diseñado queda bajo control del equipo y los triggers de foliación se instalan tal cual.

**Por qué no Flyway (por ahora):** proyecto académico/de verano, esquema estable, equipo chico. Flyway queda como mejora opcional si entra más de un desarrollador clonando el repo o si se quiere demostrar práctica industrial en el anteproyecto.

**Transición completada (2026-07-24):** tras el saneamiento de entidades (Fase 0), `ddl-auto` pasó de `none` → `validate`. Ahora el arranque falla ruidosamente si una entidad se desalinea con V1, en vez de arrancar con un esquema fantasma.

**Aplicado:**
- `application-dev.properties` → `spring.jpa.hibernate.ddl-auto=validate` (perfil `dev`, el que aplica).

### 2. Mapeo JPA de los folios — DECIDIDO: solo lectura
Los campos generados por trigger deben declararse no escribibles en la entidad, o Hibernate enviaría `NULL` y/o fallaría la validación:
```java
@Column(name = "folio", insertable = false, updatable = false)
private String folio;

@Column(name = "numero_control", insertable = false, updatable = false)
private String numeroControl;
```
La app lee el folio tras el `save()`/`flush()` (el trigger ya lo seteó en la BD).

### 3. Auditoría (AFTER) — DECIDIDO: en Spring, no en trigger
El CLAUDE.md menciona triggers AFTER de auditoría, pero la BD no conoce el usuario/IP de la petición. Se implementará con un `AuditLogAspect` (o `HandlerInterceptor`) en Spring que escribe en `audit_logs` con el `user_id` del JWT, `event_type`, `description` e `ip_address`. La tabla `audit_logs` ya existe en V1.

### 4. Zonas horarias — PENDIENTE (menor)
El esquema usa `TIMESTAMP` (sin zona). Recomendado `TIMESTAMPTZ` para una institución pública. Aplazar hasta revisar el mapeo de tipos en todas las entidades JPA (cambio sistémico).

## Saneamiento de entidades — Fase 0 (2026-07-24)

El backend de `salida/`, `acuse/` y `devolucion/` nació como andamiaje desalineado con el schema V1. La Fase 0 lo saneó replicando el patrón de `entrada/` (HU08). El schema V1 es la **fuente de verdad y no se toca**.

- **FKs de auditoría a `users`** (`usuario_registro_id`, `supervisor_id`) se mapean como **`Integer`**, no `@ManyToOne`: la BD es `INTEGER` y así `ddl-auto=validate` no marca mismatch. Las FKs de dominio (`area_remitente_id`, `entrada_origen_id`, `correspondencia_salida_id`) sí van como `@ManyToOne(fetch = LAZY)`.

- **PKs: maestras `Integer`, dominio `Long`** (corregido 2026-07-24). V1 mezcla tipos: las tablas maestras (`users`, `areas`, `series`, `subseries`, `roles`, `configuracion`) son `SERIAL` (INTEGER) y las de dominio (`correspondencia_entrada`, `correspondencia_salida`, `envios_rutas`, etc.) son `BIGSERIAL` (BIGINT). Para que `ddl-auto=validate` pase, las entidades maestras declaran `id` como **`Integer`** (y sus repositorios `JpaRepository<T, Integer>`) mientras las de dominio lo declaran como **`Long`**. Los `@ManyToOne` a maestras infieren FK `INTEGER` automáticamente, coincidiendo con V1. Esta es la decisión "corregir contra V1" del plan (alternativa descartada: unificar todo a BIGINT, que exigía migrar la BD).
- **Enums que en BD son `VARCHAR + CHECK`** (`estado`, `via_despacho`, `motivo`) se mapean como **`String`** en Java. Se eliminaron los enums huérfanos `TipoDocumento`, `EstadoDocumento`, `TipoEnvio`, `MotivoNoEntrega`.
- **`numero_control`** se declara `insertable = false, updatable = false`; la app lo lee con el patrón `save → flush → entityManager.refresh` (nunca `findById`).
- **`UsuarioAutenticadoResolver`**: el JWT lleva `subject = username`, no el id. El resolver obtiene el id del `SecurityContextHolder` y lo resuelve vía `UserRepository.findByUsername(...)`.
- Entidades saneadas: `CorrespondenciaSalida` (`numero_control`), `EnvioRuta` + `EnvioPaqueteria` (tablas `envios_rutas`, `envios_por_paqueteria`), `AcuseRecibo` (FK a salida, `nombre_quien_recibio`, `estado`), `EntregaAcuseArea` (`entrega_acuses_area`), `Devolucion` (FK, `motivo` String). `DevolucionService` pasó de clase suelta a interfaz + `DevolucionServiceImpl`.

## Componentes UI compartidos (2026-07-24)

Los componentes antes duplicados dentro de `entrada/index.jsx` (`Field`, `Switch`, `Pill`, `StatusBadge`, `SuccessModal` + `inputBase`) se extrajeron a `frontend/src/shared/components/ui/` y `shared/utils/styles.js`, y ahora los consumen `entrada`, `salida`, `acuse` y `devolucion`. El `StatusBadge` compartido es **config-driven** (`estadosMap` + `indicadores` por módulo); el `SuccessModal` compartido usa `folio`/`folioLabel`/`rows`/`onPrint`.

## Pendientes
- [ ] Implementar `JwtTokenProvider` real (HS256) y el filtro de autenticación.
- [ ] Agregar dependencia `springdoc-openapi` para habilitar SwaggerConfig.
- [ ] **Ejecutar V1 + V2 manualmente en DBeaver** (tras levantar el contenedor Postgres).
- [x] ~~Mapear entidades con `insertable=false` en folio/numero_control~~ (decisión #2 + Fase 0).
- [x] ~~Pasar `ddl-auto=none` → `validate`~~ (Fase 0).
- [x] ~~Definir roles RBAC como `enum Rol`~~ (`shared/enums/Rol.java`).
