# ============================================
# Dockerfile for Billarde Application
# All-in-one container: Frontend + Backend + SQLite
# ============================================

# ---------- Stage 1: build the frontend ----------
FROM node:22-slim AS frontend-build

WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# ---------- Stage 2: runtime ----------
FROM python:3.12-slim

# The SQLite database lives in /app/data (mounted as a volume)
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PIP_DISABLE_PIP_VERSION_CHECK=1 \
    DEBIAN_FRONTEND=noninteractive \
    TZ=Africa/Tunis \
    DATABASE_URL=sqlite:////app/data/db.sqlite3 \
    SQLITE_PATH=/app/data/db.sqlite3

# curl: healthcheck - sqlite3: backup/restore scripts
RUN apt-get update && apt-get install -y --no-install-recommends \
    nginx \
    supervisor \
    curl \
    sqlite3 \
    tzdata \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY backend/requirements.txt /app/backend/
RUN pip install -r /app/backend/requirements.txt

COPY backend/ /app/backend/
COPY --from=frontend-build /app/frontend/dist /app/frontend/dist

RUN mkdir -p /app/data /var/log/supervisor

COPY docker/nginx.conf /etc/nginx/sites-available/billarde
RUN ln -sf /etc/nginx/sites-available/billarde /etc/nginx/sites-enabled/billarde \
    && rm -f /etc/nginx/sites-enabled/default \
    && nginx -t

COPY docker/supervisord.conf /etc/supervisor/conf.d/billarde.conf

EXPOSE 80

# /api/ requires auth (401) — any non-5xx answer means Django is up
HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
    CMD curl -fs http://localhost/ >/dev/null && \
        curl -s -o /dev/null -w '%{http_code}' http://localhost/api/ | grep -qE '^[234]'

CMD ["/usr/bin/supervisord", "-c", "/etc/supervisor/supervisord.conf"]
