# PowerShell setup script for Windows users
# Usage: .\setup.ps1

Write-Host "🔧 Ledger de Certificados - Setup Script (Windows)" -ForegroundColor Cyan
Write-Host ""

# Check Docker
Write-Host "Checking Docker..." -ForegroundColor Yellow
$docker = docker --version 2>$null
if ($docker) {
    Write-Host "✓ Docker found: $docker" -ForegroundColor Green
} else {
    Write-Host "✗ Docker not found. Please install Docker Desktop for Windows" -ForegroundColor Red
    exit 1
}

# Check Docker Compose
Write-Host "Checking Docker Compose..." -ForegroundColor Yellow
$compose = docker compose version 2>$null
if ($compose) {
    Write-Host "✓ Docker Compose found: $compose" -ForegroundColor Green
} else {
    Write-Host "✗ Docker Compose not found" -ForegroundColor Red
    exit 1
}

# Copy .env if not exists
Write-Host "Checking .env file..." -ForegroundColor Yellow
if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "✓ Created .env from .env.example" -ForegroundColor Green
    Write-Host "  📝 Edit .env to customize configuration" -ForegroundColor Gray
} else {
    Write-Host "✓ .env already exists" -ForegroundColor Green
}

# Build and start
Write-Host "Building and starting services..." -ForegroundColor Yellow
docker compose up -d --build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✓ Setup complete!" -ForegroundColor Green
    Write-Host ""
    Write-Host "📍 Available URLs:" -ForegroundColor Cyan
    Write-Host "  🔵 API REST:     http://localhost:8000" -ForegroundColor Gray
    Write-Host "  🔵 Admin Panel:  http://localhost:8000/admin/" -ForegroundColor Gray
    Write-Host "  🔵 Swagger UI:   http://localhost:8000/api/docs/" -ForegroundColor Gray
    Write-Host "  🔵 Frontend:     http://localhost:8080 (via Caddy)" -ForegroundColor Gray
    Write-Host "  🔵 Proxy HTTPS:  https://localhost:8443" -ForegroundColor Gray
    Write-Host ""
    Write-Host "🔐 Default Admin Credentials:" -ForegroundColor Cyan
    Write-Host "  Email:    admin@ledger.local" -ForegroundColor Gray
    Write-Host "  Password: changeme-admin (from .env)" -ForegroundColor Gray
    Write-Host ""
    Write-Host "📋 Useful commands:" -ForegroundColor Cyan
    Write-Host "  docker compose logs -f              Follow logs" -ForegroundColor Gray
    Write-Host "  docker compose exec api bash        Shell in API" -ForegroundColor Gray
    Write-Host "  docker compose exec db psql -U ledger_user -d ledger_db" -ForegroundColor Gray
    Write-Host "  docker compose down                 Stop services" -ForegroundColor Gray
    Write-Host ""
} else {
    Write-Host "✗ Setup failed. Check Docker status." -ForegroundColor Red
    exit 1
}
