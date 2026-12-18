#!/usr/bin/env bash
# ==============================================================================
# GaviTasks Enterprise Production Deployment Script
# Gavi Technologies -- Continuous Delivery Pipeline
# ==============================================================================
set -euo pipefail

echo "=========================================================="
echo "[*] GaviTasks Enterprise -- Starting Production Deployment"
echo "=========================================================="

# 1. Environment Verification
if [ ! -f .env ]; then
  if [ -f .env.example ]; then
    echo "[!] .env file not found. Copying from .env.example..."
    cp .env.example .env
  else
    echo "[!] Generating default .env..."
    touch .env
  fi
fi

# 2. Dependency & Code Quality Pre-flight
echo "[*] Running Backend Unit Tests..."
cd backend
python -m pytest tests -v
cd ..

echo "[*] Building React 19 Production Bundle..."
cd frontend
npm ci
npm run build
cd ..

# 3. Docker Compose Orchestration
if command -v docker &> /dev/null; then
  echo "[*] Deploying Containers with Docker Compose..."
  docker compose -f docker-compose.prod.yml down --remove-orphans || true
  docker compose -f docker-compose.prod.yml up -d --build

  echo "[*] Waiting for Services to become healthy..."
  sleep 5
  docker compose -f docker-compose.prod.yml ps

  echo "=========================================================="
  echo "[SUCCESS] GaviTasks Deployed Successfully!"
  echo "Web UI:      http://localhost:80 (or your configured domain)"
  echo "API Docs:    http://localhost:8000/api/v1/docs"
  echo "Health:      http://localhost:8000/api/v1/health"
  echo "=========================================================="
else
  echo "[!] Docker not detected. Built artifacts ready in frontend/dist."
fi
