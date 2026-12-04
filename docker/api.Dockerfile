# API de gestión (Express). Imagen mínima, sin herramientas de desarrollo y sin permisos de administrador.
FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# Solo dependencias de producción + tsx para ejecutar TypeScript directamente
RUN npm ci --omit=dev --legacy-peer-deps --ignore-scripts \
 && npm install --no-save --legacy-peer-deps --ignore-scripts tsx@4

FROM node:24-alpine
ENV NODE_ENV=production API_PORT=3100
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json tsconfig.json ./
COPY server ./server
COPY src/gestion ./src/gestion
COPY src/lib ./src/lib
# schema.sql y seed.sql: los usa el botón de restablecer datos demo, solo cuando se activa
COPY database/schema.sql database/seed.sql ./database/
# Los archivos de prueba no hacen falta en producción
RUN rm -rf server/__tests__ src/gestion/__tests__ src/lib/__tests__ \n && mkdir -p /data/uploads && chown -R node:node /app /data/uploads
USER node
EXPOSE 3100
HEALTHCHECK --interval=15s --timeout=3s --start-period=20s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3100/api/health || exit 1
CMD ["node", "--import", "tsx", "server/index.ts"]
