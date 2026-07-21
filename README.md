# Sistema Gestor de Correspondencia

Sistema de gestión y archivo de correspondencia con cumplimiento **INFODF / AGN**.

## Stack
- **Backend**: Spring Boot (Java 21), Maven, Spring Security (RBAC), Spring Data JPA, Jakarta Validation.
- **Frontend**: React + Vite (gestionado con **pnpm**), ESLint, Tailwind CSS.
- **Base de datos**: PostgreSQL 16 (Docker), accesible en `localhost:5432`.

## Estructura
```
gestor-correspondencia/
├── backend/                 # API Spring (paquete com.infodf.correspondencia)
├── frontend/                # SPA React + Vite (src/modules espeja al backend)
├── database/                # init.sql para el contenedor Postgres
├── docs/                    # manuales y decisiones.md
├── docker-compose.yml       # orquesta postgres + backend + frontend
└── .env.example
```
Módulos de dominio: `auth`, `catalogo`, y bajo `correspondencia/`: `entrada`, `salida`, `acuse`, `devolucion`.
> `bandeja` se integró en **entrada** y `envio` en **salida** (ver `docs/decisiones.md`).

## Comandos
### Backend (desde `backend/`)
```bash
./mvnw spring-boot:run          # levanta la API en :8080
./mvnw clean package            # build del JAR
```
### Frontend (desde `frontend/`)
```bash
pnpm install
pnpm dev                        # dev server en :5173
pnpm build
```
### Docker (raíz)
```bash
docker compose up --build       # postgres + backend + frontend
```

## Base de datos
- Credenciales por defecto: `admin` / `admin123`, DB `correspondencia_db`.
- Esquema de referencia y triggers de foliación/auditoría en `backend/src/main/resources/db/migration/`.
