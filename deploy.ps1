# ==============================================================================
# GaviTasks Enterprise Production Deployment Script (PowerShell)
# Gavi Technologies -- Continuous Delivery Pipeline
# ==============================================================================
$ErrorActionPreference = "Stop"

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "[*] GaviTasks Enterprise -- Starting Production Deployment" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Environment Verification
if (-not (Test-Path .env)) {
    if (Test-Path .env.example) {
        Write-Host "[!] .env file not found. Copying from .env.example..." -ForegroundColor Yellow
        Copy-Item .env.example .env
    }
}

# 2. Dependency & Code Quality Pre-flight
Write-Host "[*] Running Backend Unit Tests..." -ForegroundColor Green
Push-Location backend
python -m pytest tests -v
Pop-Location

Write-Host "[*] Building React 19 Production Bundle..." -ForegroundColor Green
Push-Location frontend
npm.cmd run build
Pop-Location

# 3. Docker Compose Orchestration (Optional)
if (Get-Command docker -ErrorAction SilentlyContinue) {
    Write-Host "[*] Deploying Containers with Docker Compose..." -ForegroundColor Green
    docker compose -f docker-compose.prod.yml down --remove-orphans
    docker compose -f docker-compose.prod.yml up -d --build

    Write-Host "==========================================================" -ForegroundColor Cyan
    Write-Host "[SUCCESS] GaviTasks Deployed Successfully via Docker!" -ForegroundColor Green
    Write-Host "Web UI:      http://localhost:80" -ForegroundColor White
    Write-Host "API Docs:    http://localhost:8000/api/v1/docs" -ForegroundColor White
    Write-Host "Health:      http://localhost:8000/api/v1/health" -ForegroundColor White
    Write-Host "==========================================================" -ForegroundColor Cyan
} else {
    Write-Host "[*] Docker not running. Production build ready in frontend/dist." -ForegroundColor Yellow
}
