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

## Proyección por HU (al implementarse)
| HU | Endpoint base | Rol(es) |
|---|---|---|
| HU05 | `PUT /api/users/{id}/roles` | R1 |
| HU08 | `/api/correspondencia/entrada` | R4 |
| HU09 | `/api/correspondencia/salida` | R4 (urgente → R3 autoriza) |
| HU10 | `/api/correspondencia/salida/envios/ruta` | R3 |
| HU11 | `/api/correspondencia/entrada/bandeja` | R5 |
| HU12 | `/api/correspondencia/acuse` (recepción) | R4 |
| HU13 | `/api/correspondencia/acuse` (entrega) | R4 |
| HU14 | `/api/correspondencia/devolucion` | R4 |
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
