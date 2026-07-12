# frontend/Dockerfile
FROM node:20-alpine
WORKDIR /app

# Habilitar Corepack para gestionar pnpm de forma nativa y segura
RUN corepack enable && corepack prepare pnpm@latest --activate

# Copiar manifiestos de control
COPY package.json pnpm-lock.yaml* ./

# Instalación estricta y aislada de dependencias
RUN pnpm install

COPY . .
EXPOSE 5173

# Levantar el entorno local exponiendo el host
CMD ["pnpm", "run", "dev", "--", "--host"]