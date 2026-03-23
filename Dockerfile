# ══════════════════════════════════════════════════════════════════════════════
# API Financiera — Dockerfile
# Análisis de Algoritmos · Universidad del Quindío
#
# Estrategia: build multi-etapa
#   1. "deps"       → instala solo dependencias de producción
#   2. "production" → imagen final mínima, sin herramientas de build
#
# Seguridad:
#   · Imagen base Alpine (superficie de ataque reducida)
#   · Usuario no-root "node" (incluido en node:alpine)
#   · Sin secretos en capas: las credenciales se inyectan en tiempo de ejecución
#   · Sin shell de root en la imagen final
# ══════════════════════════════════════════════════════════════════════════════

# ── Etapa 1: instalación de dependencias ──────────────────────────────────────
FROM node:22-alpine AS deps

WORKDIR /app

# Copiar solo manifiestos para maximizar caché de capas:
# si package.json no cambia, Docker reutiliza esta capa.
COPY package.json package-lock.json* ./

# Instalar únicamente dependencias de producción.
# --ignore-scripts : bloquea scripts de terceros durante el build.
# --no-audit --no-fund: omite llamadas de red innecesarias → build más rápido.
# El cache de npm se limpia en la misma capa para no engordar la etapa deps.
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund \
    && npm cache clean --force


# ── Etapa 2: imagen de producción ─────────────────────────────────────────────
FROM node:22-alpine AS production

# Metadatos OCI estándar — un solo LABEL = una sola capa de metadata
LABEL org.opencontainers.image.title="API Financiera — Análisis de Algoritmos UQ" \
      org.opencontainers.image.description="API REST con 12 algoritmos de ordenamiento sobre datos OHLCV (PostgreSQL)" \
      org.opencontainers.image.authors="Equipo UQ — Análisis de Algoritmos" \
      org.opencontainers.image.version="1.0.0"

# Variables de entorno de producción.
# NUNCA incluir contraseñas aquí — se inyectan en docker-compose.yml o en el orquestador.
ENV NODE_ENV=production \
    PORT=3000 \
    API_PREFIX=/api/v1

WORKDIR /app

# Copiar con --chown directamente en COPY: evita el costoso "RUN chown -R",
# que duplicaba todas las capas anteriores solo para cambiar permisos.
# La imagen node:alpine ya incluye el usuario "node" (uid 1000).
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node src/ ./src/
COPY --chown=node:node package.json ./

USER node

# Documentar el puerto que expone el contenedor (no publica, solo informa)
EXPOSE 3000

# Health check: consulta el endpoint de listado de algoritmos.
# --start-period da tiempo a que la app conecte con PostgreSQL al arrancar.
HEALTHCHECK --interval=30s --timeout=10s --start-period=20s --retries=3 \
  CMD wget -qO- http://localhost:3000/api/v1/algoritmos > /dev/null || exit 1

# Comando de arranque — usa el script "start" de producción
CMD ["node", "src/index.js"]
