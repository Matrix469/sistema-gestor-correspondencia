# Matriz RBAC — Sistema Gestor de Correspondencia

Modelo: **multi-rol** (un usuario puede tener 1+ roles; tabla `user_roles` N:M).
Autorización backend con `@PreAuthorize("hasRole('Rx')")`. Defensa en profundidad en el frontend con `RequireRole`.

## Roles
| Rol | Perfil |
|---|---|
| **R1** | Administrador del Sistema (TI) |
| **R2** | Coordinador de Archivos |
| **R3** | Supervisor UC |
| **R4** | Personal UC (ventanilla) |
| **R5** | Personal de Área |

`Autenticado` = cualquier usuario con sesión válida (R1–R5).

## Endpoints implementados

| Método | Endpoint | Acceso |
|---|---|---|
| POST | `/api/auth/login` | Público |
| POST | `/api/auth/logout` | Público |
| POST | `/api/auth/cambiar-password` | Autenticado (cambia su propia contraseña) |
| GET | `/api/users`, `/{id}` | R1 |
| POST | `/api/users` (alta usuario) | R1 |
| GET | `/api/catalogo/series`, `/{id}`, `/{id}/subseries` | Autenticado |
| POST/PUT/DELETE | `/api/catalogo/series/**` | R1, R2 |
| GET | `/api/catalogo/areas`, `/{id}` | Autenticado |
| POST/PUT/DELETE | `/api/catalogo/areas/**` | R1, R2 |
| POST | `/api/correspondencia/entrada` | R4 |
| GET | `/api/correspondencia/entrada/bandeja` | R3, R4 |
| GET | `/api/correspondencia/entrada/mi-bandeja` | R5 |
| POST | `/api/correspondencia/entrada/{id}/notificar` | R3, R4 |
| POST | `/api/correspondencia/entrada/{id}/recepcion` | R5 |
| POST | `/api/correspondencia/salida` | R4, R5 |
| GET | `/api/correspondencia/salida/{id}`, `/salida/bandeja` | Autenticado |
| POST | `/api/correspondencia/salida/{id}/ruta`, `/{id}/paqueteria` | R3 |
| POST | `/api/correspondencia/acuse` | R4 |
| GET | `/api/correspondencia/acuse/{id}` | Autenticado |
| POST | `/api/correspondencia/devolucion` | R3, R4 |
| GET | `/api/correspondencia/devolucion/{id}` | Autenticado |

> Los `GET` de detalle (`/{id}`) no llevan `@PreAuthorize`: cualquier autenticado los consulta. Las bandejas sí se restringen: `/entrada/bandeja` (R3, R4 — global UC) y `/entrada/mi-bandeja` (R5 — filtrada por las áreas del usuario). La escritura (`POST`) siempre está restringida por rol.

## Endpoints por Historia de Usuario (implementados)

| HU | Endpoint(s) | Rol(es) | Transición de estado |
|---|---|---|---|
| HU08 | `POST /entrada` | R4 | crea la entrada en `REGISTRADA` |
| HU11 | `GET /entrada/bandeja`, `POST /entrada/{id}/notificar` | R3, R4 | `REGISTRADA` → `NOTIFICADA` (notifica al área) |
| HU11 | `GET /entrada/mi-bandeja`, `POST /entrada/{id}/recepcion` | R5 | `NOTIFICADA` → `RECOGIDA` (recepción en el área) |
| HU09 | `POST /salida`, `GET /salida/{id}`, `GET /salida/bandeja` | R4, R5 | crea la salida en `PENDIENTE` |
| HU10 | `POST /salida/{id}/ruta`, `POST /salida/{id}/paqueteria` | R3 | `PENDIENTE` → `EN_RUTA` |
| HU12 | `POST /acuse`, `GET /acuse/{id}` | R4 | `EN_RUTA`/`ENTREGADO` → `ACUSE_RECIBIDO` |
| HU13 | `POST /devolucion`, `GET /devolucion/{id}` | R3, R4 | `EN_RUTA`/`ENTREGADO` → `NO_ENTREGADO` |

Estados de `correspondencia_salida`: `PENDIENTE`, `EN_RUTA`, `ENTREGADO`, `ACUSE_RECIBIDO`, `CICLO_CERRADO`, `NO_ENTREGADO`.
Estados de `correspondencia_entrada`: `REGISTRADA`, `NOTIFICADA`, `RECOGIDA`, `EN_TRAMITE`, `CERRADA`.

## Proyección (HU no implementadas)
| HU | Endpoint base | Rol(es) |
|---|---|---|
| HU05 | `PUT /api/users/{id}/roles` | R1 |
| HU03 | `/api/auth/recuperar-password`, `/restablecer-password` | Público |

## Frontend (guards)
- `ProtectedRoute`: requiere sesión; si no, redirige a `/login`.
- `RequireRole`: restringe por rol. `/catalogo` → **R1, R2**; `/usuarios` → **R1**; `/entrada` → **R3, R4**; `/mi-bandeja` → **R5**; `/salida` → **R3, R4, R5**; `/acuse`, `/devolucion` → **R4**.
- `Inicio`: redirige a la primera sección accesible según rol (R5 → `/mi-bandeja`, R4 → `/entrada`, R3 → `/salida`, R1/R2 → `/catalogo`).

## Reglas
- R1 puede todo lo administrativo (usuarios, roles, logs).
- R2 gestiona el catálogo archivístico (series, subseries, áreas).
- Las lecturas de catálogo son abiertas a los autenticados (R4/R5 las necesitan para registrar correspondencia).
- Cada endpoint de escritura debe llevar `@PreAuthorize` desde el día 1.
