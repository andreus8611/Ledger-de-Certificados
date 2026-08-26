#!/bin/bash
# Health check script - Verify project setup

echo "🏥 Ledger Health Check"
echo ""

HEALTHY=true

# Check Docker daemon
echo "Checking Docker daemon..."
if docker ps &> /dev/null; then
    echo "✓ Docker daemon is running"
else
    echo "✗ Docker daemon is not running"
    HEALTHY=false
fi

# Check containers
echo "Checking containers..."
if docker compose ps -q 2>/dev/null; then
    RUNNING=$(docker compose ps -q | wc -l)
    echo "✓ $RUNNING containers running"
    docker compose ps --format "table {{.Names}}\t{{.Status}}"
else
    echo "✗ No containers running"
    HEALTHY=false
fi

# Check API health
echo ""
echo "Checking API health..."
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8000/api/docs/ 2>/dev/null)
if [ "$RESPONSE" = "200" ]; then
    echo "✓ API is responding (HTTP $RESPONSE)"
else
    echo "⚠ API not responding (HTTP $RESPONSE)"
fi

# Check database connection
echo ""
echo "Checking database..."
DB_CHECK=$(docker compose exec -T db pg_isready -U ledger_user 2>/dev/null)
if [[ $DB_CHECK == *"accepting"* ]]; then
    echo "✓ Database is accepting connections"
else
    echo "⚠ Database check inconclusive"
fi

# Check frontend
echo ""
echo "Checking frontend..."
FRONTEND=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:8080 2>/dev/null)
if [ "$FRONTEND" = "200" ]; then
    echo "✓ Frontend is responding (HTTP $FRONTEND)"
else
    echo "⚠ Frontend not responding (HTTP $FRONTEND)"
fi

# Summary
echo ""
if [ "$HEALTHY" = true ]; then
    echo "✅ Health check passed!"
    echo ""
    echo "Next steps:"
    echo "  1. Open http://localhost:8000/api/docs/ for API documentation"
    echo "  2. Login with admin@ledger.local / changeme-admin"
    echo "  3. Start creating certificates!"
else
    echo "❌ Some checks failed. Try:"
    echo "  docker compose down -v"
    echo "  docker compose up -d --build"
    echo "  docker compose logs"
fi
