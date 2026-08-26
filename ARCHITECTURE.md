# Arquitectura

## Stack

- **Backend**: Django 5.2 LTS + DRF, correr en Gunicorn
- **Frontend**: React 18 con Vite, compilado a HTML/CSS/JS estático
- **Base de datos**: PostgreSQL 17 con triggers para inmutabilidad
- **Proxy**: Caddy 2 para TLS y enrutamiento

## Componentes

### Backend (api)
- Django application con 3 apps: core, users, certificates
- DRF serializers para API
- SimpleJWT para tokens
- Argon2id para contraseñas
- django-pghistory para auditoría

### Frontend (web)
- React 18 + TypeScript
- Vite para build
- TanStack Query para estado
- Axios para HTTP
- TailwindCSS para estilos

### Base de datos
- PostgreSQL 17
- Triggers para prevenir UPDATE/DELETE en certificados firmados
- Volumen pgdata para persistencia

### Proxy (proxy)
- Caddy 2 en puerto 8080
- Redirige /api/* al backend
- Sirve / desde el frontend estático

## Flujos principales

### Login
- POST /api/auth/login/ con email y password
- Retorna access_token y refresh_token
- Tokens se guardan en localStorage

### Crear certificado
- POST /api/ledger/certificates/ con referencia y documento
- Solo Elaborador puede crear
- Crea certificado en estado "draft"

### Firmar certificado
- POST /api/ledger/certificates/{id}/sign/
- Solo Firmante puede firmar
- Cambia estado a "signed"
- Triggers de BD previenen modificación después

### Corregir (Supersesión)
- POST /api/ledger/certificates/{id}/supersede/
- Crea nuevo certificado con referencia "-v2"
- Original queda marcado como reemplazado
- Ambas versiones quedan en histórico

Elaborador (after signed cert error)
    ↓ (1) POST /api/v1/ledger/certificates/{id}/supersede/ (new data)
    ├──> Permission check (IsElaborador)
    ├──> Business logic check (original must be signed)
    ├──> Create new certificate (reference='CERT-0002-v2', ...)
    ├──> Link: old.superseded_by = new
    ├──> Update old: status='superseded'
    ├──> Signal triggers audit log
    ↓ (2) Response: New Certificate (draft, ready to sign)
    └──> Original certificate intact, visible in history
```

## Seguridad en Capas

### 1. API Layer (Django REST Framework)
```python
# Autenticación
- SimpleJWT (15min access + rotated refresh)
- Re-authentication for sensitive ops

# Autorización
- IsAuthenticated: Must have valid JWT
- IsAdmin: Only admin users
- IsElaborador: Create certificates
- IsFirmante: Sign certificates
- IsAuditor: Read-only

# Validación
- Serializers: Input validation + type checking
- Business logic in models: Custom validators
```

### 2. Database Layer (PostgreSQL)
```sql
-- Append-only audit trail
ALTER TABLE core_auditevent ENABLE ROW LEVEL SECURITY;

-- Immutability of signed certificates
CREATE TRIGGER prevent_signed_update
BEFORE UPDATE ON certificates_certificate
FOR EACH ROW
WHEN (OLD.status = 'signed')
DO RAISE EXCEPTION 'Cannot update signed certificate';

-- Similar for DELETE
```

### 3. Transport Layer (Caddy)
```
- TLS internal (self-signed for dev, real certs for prod)
- HTTP/2 support
- Security headers (HSTS, CSP, etc.)
```

### 4. Credentials & Secrets
```
- .env file (git-ignored)
- ADMIN_PASSWORD in .env
- SECRET_KEY in .env
- DB credentials in .env
- Production: Use .env.prod with strong secrets
```

## Almacenamiento de Datos

### PostgreSQL Schema

```sql
-- Users & Roles
users_user                 -- Custom user model (UUID pk)
auth_group                 -- Django groups
users_role                 -- Domain roles (admin, elaborador, etc)
users_user_roles           -- M2M: users <-> roles

-- Certificates (Core Domain)
certificates_certificate           -- Main certificate entity
  - id (UUID)
  - reference (unique, indexed)
  - status (draft/signed/superseded)
  - created_by (FK: user)
  - signed_by (FK: user, nullable)
  - signature (text, immutable when signed)
  - content_hash (SHA-256)
  - superseded_by (FK: certificate, nullable)
  - created_at, signed_at

certificates_certificateversion    -- Immutable snapshots per sign
  - id (UUID)
  - certificate (FK)
  - version_number (1, 2, 3...)
  - content_snapshot (JSON)
  - content_hash (SHA-256)
  - signature (text)
  - signed_by (FK: user)
  - signed_at
  - is_current (boolean)

-- Audit Trail
core_auditevent                    -- Append-only log
  - event_type (created/updated/signed/superseded/accessed)
  - entity_type (string)
  - entity_id (UUID)
  - user (FK: user, nullable)
  - timestamp (auto_now_add)
  - ip_address
  - details (JSON)

-- Simple History (Django-simple-history)
certificates_historicalcertificate  -- Auto-generated history table
users_historicaluser                 -- Auto-generated history table
```

### Volúmenes Docker

| Volumen | Ruta | Propósito |
|---------|------|----------|
| `pgdata` | `/var/lib/postgresql/data` | Base de datos PostgreSQL |
| `caddy_data` | `/data` | Certificados TLS de Caddy |
| `caddy_config` | `/config` | Configuración de Caddy |

## Flujo CI/CD

### GitHub Actions

#### Backend Tests (`.github/workflows/backend.yml`)
```yaml
on: [push, pull_request] to main/develop
├── Python 3.12 setup
├── Install deps (from requirements.txt)
├── PostgreSQL service
├── Run migrations
├── Run pytest (--cov)
└── Upload to codecov
```

#### Frontend Tests (`.github/workflows/frontend.yml`)
```yaml
on: [push, pull_request] to main/develop
├── Node 20 setup
├── npm ci
├── npm run typecheck (TypeScript)
├── npm run lint (ESLint)
└── npm run build (Vite)
```

## Performance & Scalability

### Índices en BD
```sql
-- Querys rápidos en certificados
CREATE INDEX idx_cert_ref ON certificates_certificate(reference);
CREATE INDEX idx_cert_status ON certificates_certificate(status, created_at);
CREATE INDEX idx_cert_created_by ON certificates_certificate(created_by);

-- Querys rápidos en audit
CREATE INDEX idx_audit_entity ON core_auditevent(entity_type, entity_id, timestamp);
CREATE INDEX idx_audit_user ON core_auditevent(user, timestamp);
```

### Caching (Frontend)
```typescript
// TanStack Query (React Query)
- Automatic request deduplication
- Stale-while-revalidate
- Background refetching
- Cache invalidation on mutations
```

### Database Connection Pooling
```python
# Gunicorn processes: 4 (docker-compose.yml)
# Each with DB connection pool
# Total: ~4-8 persistent connections to PostgreSQL
```

## Resiliencia & Disaster Recovery

### Backups
```bash
# PostgreSQL volume is persisted
# Production: Use AWS RDS automated backups / Azure Database backup
# Local dev: `docker compose down -v` loses data (expected)
```

### Error Handling
```python
# 401: Invalid/expired JWT → refresh or login
# 403: Insufficient permissions → audit log + message to user
# 400: Validation error → return serializer errors
# 500: Unexpected error → log + return generic message
```

### Health Checks
```yaml
# docker-compose.yml
services:
  db:
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ledger_user"]
      interval: 10s
      timeout: 5s
      retries: 5
```

---

**Para más detalles**: Ver [README.md](./README.md), [DECISIONS.md](./DECISIONS.md), [CONTRIBUTING.md](./CONTRIBUTING.md).
