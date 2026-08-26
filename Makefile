.PHONY: help up down logs ps sh-api sh-web sh-db migrate test-backend test-frontend clean init-roles

help:
	@echo "Ledger de Certificados de Conformidad - Available commands"
	@echo ""
	@echo "make up              - Build and start all services in background"
	@echo "make down            - Stop all services"
	@echo "make logs            - Follow logs from all services"
	@echo "make ps              - Show status of all containers"
	@echo "make sh-api          - Open shell in api container"
	@echo "make sh-web          - Open shell in web container"
	@echo "make sh-db           - Open psql in db container"
	@echo "make migrate         - Run Django migrations"
	@echo "make init-roles      - Initialize roles and admin user"
	@echo "make test-backend    - Run backend tests (pytest)"
	@echo "make test-frontend   - Run frontend tests and build"
	@echo "make clean           - Remove containers, volumes and db data"
	@echo ""

up:
	@if [ ! -f .env ]; then cp .env.example .env; echo "✓ .env created from .env.example"; fi
	docker compose up -d --build
	@echo ""
	@echo "✓ Services starting..."
	@echo "🔵 API:     http://localhost:8000"
	@echo "🔵 Frontend: http://localhost:8080"
	@echo "🔵 Proxy:    https://localhost:8443 (accept self-signed cert)"
	@echo "🔵 Swagger:  http://localhost:8000/api/docs/"
	@echo ""

down:
	docker compose down

logs:
	docker compose logs -f

ps:
	docker compose ps

sh-api:
	docker compose exec api bash

sh-web:
	docker compose exec web sh

sh-db:
	docker compose exec db psql -U $$(grep DB_USER .env | cut -d '=' -f2) -d $$(grep DB_NAME .env | cut -d '=' -f2)

migrate:
	docker compose exec api python manage.py migrate

init-roles:
	docker compose exec api python manage.py init_roles

test-backend:
	docker compose exec api pytest -v --tb=short

test-frontend:
	docker compose exec web npm run typecheck && npm run lint && npm run build

clean:
	docker compose down -v
	rm -f .env
	@echo "✓ Cleaned up"
