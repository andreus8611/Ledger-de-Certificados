#!/bin/bash
# Setup script for Linux/Mac users
# Usage: chmod +x setup.sh && ./setup.sh

echo "🔧 Ledger de Certificados - Setup Script (Linux/Mac)"
echo ""

# Check Docker
echo "Checking Docker..."
if ! command -v docker &> /dev/null; then
    echo "✗ Docker not found. Please install Docker Desktop"
    exit 1
fi
echo "✓ Docker found: $(docker --version)"

# Check Docker Compose
echo "Checking Docker Compose..."
if ! docker compose version &> /dev/null; then
    echo "✗ Docker Compose not found"
    exit 1
fi
echo "✓ Docker Compose found"

# Copy .env if not exists
echo "Checking .env file..."
if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "✓ Created .env from .env.example"
    echo "  📝 Edit .env to customize configuration"
else
    echo "✓ .env already exists"
fi

# Build and start
echo "Building and starting services..."
docker compose up -d --build

if [ $? -eq 0 ]; then
    echo ""
    echo "✓ Setup complete!"
    echo ""
    echo "📍 Available URLs:"
    echo "  🔵 API REST:     http://localhost:8000"
    echo "  🔵 Admin Panel:  http://localhost:8000/admin/"
    echo "  🔵 Swagger UI:   http://localhost:8000/api/docs/"
    echo "  🔵 Frontend:     http://localhost:8080 (via Caddy)"
    echo "  🔵 Proxy HTTPS:  https://localhost:8443"
    echo ""
    echo "🔐 Default Admin Credentials:"
    echo "  Email:    admin@ledger.local"
    echo "  Password: changeme-admin (from .env)"
    echo ""
    echo "📋 Useful commands:"
    echo "  docker compose logs -f              Follow logs"
    echo "  docker compose exec api bash        Shell in API"
    echo "  docker compose exec db psql -U ledger_user -d ledger_db"
    echo "  docker compose down                 Stop services"
    echo ""
else
    echo "✗ Setup failed. Check Docker status."
    exit 1
fi
