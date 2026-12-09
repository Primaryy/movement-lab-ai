# Stage 1: Build static site
FROM node:22-alpine AS builder
WORKDIR /app/web

COPY web/package.json web/package-lock.json ./
RUN npm ci

# Copy only build inputs (never copy host node_modules or dist)
COPY web/index.html web/vite.config.js ./
COPY web/src ./src
COPY web/public ./public
COPY web/scripts ./scripts
COPY content /app/content

ARG SITE_URL=""
ARG COMMERCIAL_BUILD=""
ENV SITE_URL=${SITE_URL}
ENV COMMERCIAL_BUILD=${COMMERCIAL_BUILD}

RUN npm run build && npm run check:seo

# Stage 2: Minimal Node static runtime (no Nginx, no node_modules)
FROM node:22-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV DIST_DIR=/app/dist

COPY --from=builder /app/web/dist ./dist
COPY web/server.mjs ./server.mjs

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz || exit 1

CMD ["node", "server.mjs"]
