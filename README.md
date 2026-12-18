# MANABHI CRAFTS

> *"Handmade with love, made to make you smile."*

Full-stack digital boutique and store management platform for **Manabhi Crafts** — handmade crafts, floral creations, handmade bouquets, cute accessories, and thoughtful gifts.

## Architecture Overview

- **Frontend (`frontend/`)**: React 19, Vite, Tailwind CSS v4, Motion (`motion/react`), React Router v7, Lucide React.
- **Backend (`backend/`)**: Python, FastAPI, SQLAlchemy 2.x, Alembic, PostgreSQL (`psycopg`), JWT authentication (`PyJWT`), bcrypt password hashing.
- **Database (`database/`)**: Schema migrations and PostgreSQL backup/restore procedures.
- **Assets (`products/`, `assets/`, `frontend/public/images/`)**: Original Manabhi Crafts product photographs and official brand logo (originals inside `products/` preserved untouched).
- **Documentation (`documentation/`)**: Architecture, deployment, security, and operations guides — see [ARCHITECTURE_AND_DEPLOYMENT.md](documentation/ARCHITECTURE_AND_DEPLOYMENT.md).

## Quick Local Start

### 1. Backend (`http://127.0.0.1:8000`)

```powershell
Set-Location backend
.\.venv\Scripts\Activate.ps1
# Configure backend/.env from backend/.env.example
alembic upgrade head
python -m app.db.seed
uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Create an initial admin account:

```powershell
python -m app.cli.create_admin --email admin@yourdomain.com --name "Store Admin"
```

### 2. Frontend (`http://127.0.0.1:5173`)

```powershell
Set-Location frontend
npm install
# Configure frontend/.env from frontend/.env.example (VITE_API_URL=http://127.0.0.1:8000)
npm run dev
```

## Automated Testing & Production Build

```powershell
# Backend test suite (19 tests)
Set-Location backend
.\.venv\Scripts\pytest.exe -v

# Frontend production build
Set-Location frontend
npm run build
```

See [documentation/ARCHITECTURE_AND_DEPLOYMENT.md](documentation/ARCHITECTURE_AND_DEPLOYMENT.md) for full production deployment, PostgreSQL setup, object storage, and disaster-recovery instructions.
