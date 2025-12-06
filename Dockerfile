# Multi-stage build for TaskFlow

# Stage 1: Build backend
FROM node:20-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci
COPY backend/ ./
RUN npm run build

# Stage 2: Build frontend
FROM node:20-alpine AS frontend-builder
WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# Stage 3: Runtime
FROM node:20-alpine
WORKDIR /app

# Install dependencies for runtime
RUN apk add --no-cache bash

# Copy built backend
COPY --from=backend-builder /app/backend/dist ./backend/dist
COPY --from=backend-builder /app/backend/package*.json ./backend/
COPY --from=backend-builder /app/backend/node_modules ./backend/node_modules

# Copy built frontend
COPY --from=frontend-builder /app/frontend/dist ./frontend/dist
COPY --from=frontend-builder /app/frontend/package*.json ./frontend/

# Copy shared types
COPY shared ./shared

# Copy test runner
COPY run_tests.sh ./
RUN chmod +x run_tests.sh

# Create app user
RUN addgroup -g 1001 -S appuser && \
    adduser -S appuser -u 1001

USER appuser

# Default command runs tests
ENTRYPOINT ["./run_tests.sh"]

