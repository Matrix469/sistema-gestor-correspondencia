# Decisiones de Diseño

## Arquitectura
- **Screaming Architecture / Module-Driven**: el layout refleja el dominio de correspondencia, no capas técnicas. Mapeo 1:1 entre módulos del backend y vistas del frontend.
- **Backend**: Spring Boot, paquete base `com.infodf.correspondencia`, separación `shared/` (transversal) + `modules/` (por dominio). Cada módulo sigue `controller → service → repository → model`, con `dto` y `mapper`.
- **Frontend**: React + Vite (pnpm), espejo de módulos bajo `src/modules/` y utilidades transversales en `src/shared/`.

## Integración de módulos (2026-07-16)
- **Bandeja** se integra dentro de **entrada** (endpoint `GET /api/correspondencia/entrada/bandeja`, DTO `BandejaItemResponse`). No existe módulo `bandeja/` separado.
- **Envío** se integra dentro de **salida** (modelos `Envio` y `Ruta`, endpoint `POST /api/correspondencia/salida/envios/ruta`). No existe módulo `envio/` separado.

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

### 1. Gestión del esquema — DECIDIDO: manual (DBeaver) + `ddl-auto=none`
Los scripts V1/V2 se ejecutan **manualmente en DBeaver** contra la BD del contenedor Docker. Hibernate queda con `ddl-auto=none` (no crea, ni modifica, ni valida el esquema), de modo que el esquema bien diseñado queda bajo control del equipo y los triggers de foliación se instalan tal cual.

**Por qué no Flyway (por ahora):** proyecto académico/de verano, esquema estable, equipo chico. Flyway queda como mejora opcional si entra más de un desarrollador clonando el repo o si se quiere demostrar práctica industrial en el anteproyecto.

**Transición prevista:** cuando las entidades JPA estén alineadas con V1, pasar `ddl-auto` de `none` → `validate` (verifica entity↔tabla sin alterar). Hoy `validate` rompería el arranque porque las entidades son esqueletos.

**Aplicado (2026-07-21):**
- `application.properties` → `ddl-auto=none`
- `application-dev.properties` → `ddl-auto=none` (este es el que aplica: perfil `dev`)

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

## Pendientes
- [ ] Definir los 4 roles RBAC y reemplazar `User.rol` (String) por un `enum Rol`.
- [ ] Implementar `JwtTokenProvider` real (HS256) y el filtro de autenticación.
- [ ] Agregar dependencia `springdoc-openapi` para habilitar SwaggerConfig.
- [ ] **Ejecutar V1 + V2 manualmente en DBeaver** (tras levantar el contenedor Postgres).
- [ ] Mapear entidades de entrada/salida con `insertable=false` en folio/numero_control (decisión #2).
- [ ] Cuando las entidades estén alineadas con V1: pasar `ddl-auto=none` → `validate`.
