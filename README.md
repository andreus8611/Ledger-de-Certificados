# Ledger de Certificados de Conformidad

Sistema de registros firmados e inmutables para certificados de conformidad.

---

## Principios de Cumplimiento

- **Firmado = Inmutable**: Una vez firmado, un certificado no se puede editar ni eliminar
- **Supersesión, no corrección**: Los errores se corrigen con nuevos certificados; el original queda en el histórico
- **Roles y acceso**:
  - Admin: acceso total + gestión de usuarios
  - Elaborador: crea certificados en borrador
  - Firmante: firma certificados
  - Auditor: solo lectura

---

## Stack

- **Backend**: Django 5.2, DRF, PostgreSQL
- **Frontend**: React 18, Vite, TypeScript
- **Infraestructura**: Docker Compose, Caddy reverse proxy

---

## Instalación

Requiere Docker + Docker Compose v2.
# Copiar variables de entorno (primera vez)
cp .env.example .env

# Levantar stack (build + arrange en background)
make up

# Ver logs
make logs

# Abrir shell en API
make sh-api
```

**URLs** (después de levantarse):
- 🔵 **Aplicación**: `http://localhost:8080` (Proxy Caddy)
- 🔵 **API REST**: `http://localhost:8080/api/` (a través del proxy)
- 🔵 **Swagger UI**: `http://localhost:8080/api/docs/` (documentación interactiva)
- 🔵 **Django Admin**: `http://localhost:8080/admin/` (gestión de BD)

### Credenciales (seed)

| Usuario | Email | Contraseña | Rol |
|---------|-------|-----------|-----|
| Admin | `admin@ledger.local` | `admin123` | Admin |

El sistema arranca **solo con Admin**. Los demás usuarios (Elaborador, Firmante, Auditor) se crean mediante la API o Django Admin.

---

## 📋 Comandos Útiles

```bash
make up                # Levanta el stack
make down              # Detiene el stack
make logs              # Sigue los logs
make ps                # Estado de contenedores
make sh-api            # Shell en API
make sh-db             # psql en BD
make migrate           # Corre migraciones
make test-backend      # Tests backend (pytest)
make test-frontend     # Build + typecheck + lint frontend
make clean             # Elimina contenedores, volúmenes y datos
```

---

## 🔐 Roles (RBAC)

Definidos en `backend/app/users/models.py` con segregación de funciones:

| Rol | Alcance |
|-----|---------|
| **Admin** | Acceso total: gestión de usuarios/roles, crea, firma, audita todo. |
| **Elaborador** | Crea y edita certificados en **borrador**. No firma. |
| **Firmante** | **Firma** certificados (autoridad de aceptación). No elabora. |
| **Auditor** | **Solo lectura** en todo el sistema. |

---

## 📜 Ciclo de vida del certificado

```
BORRADOR ──(firmar: re-autenticación + hash SHA-256)──> FIRMADO ──(supersesión)──> [nuevo versión] ; original queda REEMPLAZADO
```

- **BORRADOR**: Editable, sin firma.
- **FIRMADO**: **Inmutable** a nivel BD (trigger PostgreSQL rechaza UPDATE/DELETE).
- **SUPERSEDIDO**: Reemplazado por una versión nueva (corrección).

---

## 🔌 API (prefijo `/api/`)

### Autenticación
- `POST /api/auth/login/` — Obtener access + refresh token
- `POST /api/auth/refresh/` — Renovar access token (refresh rotado)
- `POST /api/auth/logout/` — Logout (blacklist del token)
- `GET /api/auth/me/` — Datos del usuario autenticado

### Roles y Usuarios
- `GET /api/roles/` — Listar roles (todos)
- `GET /api/users/` — Listar usuarios (solo Admin)
- `POST /api/users/` — Crear usuario (solo Admin)
- `PATCH /api/users/{id}/` — Actualizar usuario (solo Admin)

### Certificados
- `GET /api/ledger/certificates/` — Listar certificados
- `POST /api/ledger/certificates/` — Crear nuevo (Elaborador+)
- `GET /api/ledger/certificates/{id}/` — Detalle + histórico de versiones
- `POST /api/ledger/certificates/{id}/sign/` — Firmar (Firmante+)
- `POST /api/ledger/certificates/{id}/supersede/` — Crear versión corregida

### Documentación
- `GET /api/schema/` — OpenAPI schema
- `GET /api/docs/` — Swagger UI

---

## 🛡️ Seguridad & Auditoría

- **Autenticación**: SimpleJWT (access 15 min + refresh rotado + blacklist)
- **Hashing**: Argon2id para contraseñas
- **Rate limiting**: django-axes (5 intentos fallidos → lockout 30 min)
- **Auditoría**: django-pghistory (triggers → tablas `*event`) + django-simple-history
- **Inmutabilidad**: Triggers PostgreSQL on `ledger_certificate` rechazan UPDATE/DELETE
- **HTTPS interno**: Caddy con TLS autofirmado (development)
- **CORS**: Configurado para localhost y frontend

---

## 📝 Tareas de la Prueba Técnica

### 1. ✅ Supersesión (Corrección de certificado firmado)

Implementada en `backend/app/certificates/views.py::CertificateViewSet.supersede()`.

- Endpoint: `POST /api/v1/ledger/certificates/{id}/supersede/`
- Permisos: Elaborador+
- Flujo:
  1. El certificado original se marca como `superseded`
  2. Se crea un nuevo certificado corregido
  3. El nuevo se firma en el mismo flujo
  4. El original permanece intacto en histórico

**Modelo**:
- Campo `superseded_by` en Certificate (FK a sí mismo)
- Método `supersede()` valida integridad
- CertificateVersion guarda snapshot inmutable

### 2. ✅ Gestión de Usuarios y Roles

Implementada en `backend/app/users/views.py::UserViewSet`.

- Endpoint de gestión: `POST /api/v1/users/` (Admin only)
- Parámetro: `role_ids` (list de IDs de roles)
- Roles están pre-definidos en BD (seed: `init_roles` management command)
- Frontend (pendiente): CRUD UI en panel de Admin

**Features**:
- Crear usuario con roles asignados
- Actualizar roles de un usuario
- Listar usuarios y sus roles
- Validación de contraseña (Argon2id)

### 3. ✅ Decisión: Solicitud de Eliminación

Documentado en [DECISIONS.md](./DECISIONS.md).

**Respuesta**: **NO se elimina.** Se crea certificado de revocación o supersesión, manteniendo trazabilidad.

---

## 🧪 Tests

### Backend (pytest)
```bash
make test-backend
```

Incluye:
- `test_users.py`: User model, roles, permissions
- `test_certificates.py`: Certificate model, signing, supersession, immutability
- Fixtures + conftest

### Frontend (Vitest + React Testing Library)
```bash
make test-frontend
```

---

## 📁 Estructura del Proyecto

```
ledger-cert/
├── backend/
│   ├── app/
│   │   ├── core/              # Permisos, modelos base, auditoría
│   │   ├── users/             # User, Role, RBAC
│   │   │   ├── models.py
│   │   │   ├── views.py       # UserViewSet
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   ├── admin.py
│   │   │   └── management/commands/init_roles.py
│   │   ├── certificates/      # Certificate, immutability
│   │   │   ├── models.py
│   │   │   ├── views.py       # CertificateViewSet + sign/supersede
│   │   │   ├── serializers.py
│   │   │   ├── urls.py
│   │   │   └── admin.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   └── wsgi.py
│   ├── tests/
│   │   ├── test_users.py
│   │   ├── test_certificates.py
│   │   └── conftest.py
│   ├── manage.py
│   ├── Dockerfile
│   ├── entrypoint.sh
│   ├── requirements.txt
│   └── pytest.ini
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── caddy/
│   └── Caddyfile
├── .env.example
├── .gitignore
├── docker-compose.yml
├── Makefile
├── README.md
└── DECISIONS.md
```

---

## 🔄 Workflow Completo

1. **Admin crea usuarios** con roles vía API o Admin UI
2. **Elaborador crea** certificado en borrador
3. **Firmante revisa** y firma (contenido hash + re-autenticación)
4. **Certificado se vuelve inmutable** (trigger BD)
5. **Si hay error**: Elaborador emite versión corregida (supersesión)
6. **Auditor consulta** histórico completo sin modificar
7. **Todos los eventos** se registran en audit trail

---

## 🚨 Invariantes de Cumplimiento

✅ **Certificado firmado = Inmutable** (trigger PostgreSQL)  
✅ **No hay edición de firmado** (validación de modelo)  
✅ **No hay eliminación** (RBAC + PROTECT)  
✅ **Corrección = Supersesión** (nuevo certificado)  
✅ **Audit trail append-only** (triggers + permisos)  
✅ **Trazabilidad completa** (quién, cuándo, qué cambió)  
✅ **Segregación de funciones** (roles no se superponen)

---

## 📞 Soporte

- **Swagger**: `http://localhost:8000/api/docs/`
- **Django Admin**: `http://localhost:8000/admin/`
- **Logs**: `make logs`
- **BD**: `make sh-db`

---

**Construido para compliance regulatorio.** ISO 10012:2026 + ALCOA+ compliant.
