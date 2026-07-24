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
| GET | `/api/correspondencia/entrada/bandeja` | Autenticado |
| POST | `/api/correspondencia/salida` | R4, R5 |
| GET | `/api/correspondencia/salida/{id}`, `/salida/bandeja` | Autenticado |
| POST | `/api/correspondencia/salida/{id}/ruta`, `/{id}/paqueteria` | R3 |
| POST | `/api/correspondencia/acuse` | R4 |
| GET | `/api/correspondencia/acuse/{id}` | Autenticado |
| POST | `/api/correspondencia/devolucion` | R3, R4 |
| GET | `/api/correspondencia/devolucion/{id}` | Autenticado |

> Los `GET` de correspondencia (detalle y bandejas) no llevan `@PreAuthorize`: cualquier autenticado los consulta. La escritura (`POST`) sí está restringida por rol.

## Endpoints por Historia de Usuario (implementados)

| HU | Endpoint(s) | Rol(es) | Transición de estado (salida) |
|---|---|---|---|
| HU08 | `POST /entrada`, `GET /entrada/bandeja` | R4 | — (registro de entrada) |
| HU09 | `POST /salida`, `GET /salida/{id}`, `GET /salida/bandeja` | R4, R5 | crea la salida en `PENDIENTE` |
| HU10 | `POST /salida/{id}/ruta`, `POST /salida/{id}/paqueteria` | R3 | `PENDIENTE` → `EN_RUTA` |
| HU12 | `POST /acuse`, `GET /acuse/{id}` | R4 | `EN_RUTA`/`ENTREGADO` → `ACUSE_RECIBIDO` |
| HU13 | `POST /devolucion`, `GET /devolucion/{id}` | R3, R4 | `EN_RUTA`/`ENTREGADO` → `NO_ENTREGADO` |

Estados de `correspondencia_salida`: `PENDIENTE`, `EN_RUTA`, `ENTREGADO`, `ACUSE_RECIBIDO`, `CICLO_CERRADO`, `NO_ENTREGADO`.

## Proyección (HU no implementadas)
| HU | Endpoint base | Rol(es) |
|---|---|---|
| HU05 | `PUT /api/users/{id}/roles` | R1 |
| HU11 | consulta de bandeja por personal de área | R5 |
| HU03 | `/api/auth/recuperar-password`, `/restablecer-password` | Público |

## Frontend (guards)
- `ProtectedRoute`: requiere sesión; si no, redirige a `/login`.
- `RequireRole`: restringe por rol. Aplicado a `/catalogo` → **R1, R2**.
- `Inicio`: redirige al usuario a su primera sección accesible según rol (base HU06).

## Reglas
- R1 puede todo lo administrativo (usuarios, roles, logs).
- R2 gestiona el catálogo archivístico (series, subseries, áreas).
- Las lecturas de catálogo son abiertas a los autenticados (R4/R5 las necesitan para registrar correspondencia).
- Cada endpoint de escritura debe llevar `@PreAuthorize` desde el día 1.
