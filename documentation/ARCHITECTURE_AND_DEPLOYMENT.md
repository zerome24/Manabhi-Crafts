# Manabhi Crafts — Architecture, Testing & Production Deployment Guide

## 1. Project Architecture

```text
MANABHI-CRAFTS/
├── assets/                   # Organized non-destructive copies (logo, products, banners, lifestyle)
├── backend/                  # FastAPI REST API + Admin API + Alembic migrations + pytest suite
│   ├── alembic/              # Schema revisions (0001_initial_schema, 0002_admin_and_settings)
│   ├── app/
│   │   ├── api/routes/       # auth, users, categories, products, orders, reviews, settings, admin
│   │   ├── cli/              # create_admin management command
│   │   ├── core/             # config (env & prod validation), security (JWT/bcrypt), rate_limit
│   │   ├── db/               # SQLAlchemy engine/session and catalogue seed script
│   │   ├── models/           # User, Category, Product, Address, Order, OrderItem, OrderStatusHistory, Review, StoreSettings
│   │   ├── schemas/          # Pydantic v2 request/response schemas & URL/phone/slug validators
│   │   └── services/         # auth, catalogue, order calculation, storage (local | cloudinary), seeding
│   ├── tests/                # pytest API, business logic, admin RBAC, and security tests
│   ├── Dockerfile            # Production container definition
│   └── .env.example          # Environment variable template
├── database/                 # PostgreSQL schema summary and pg_dump/pg_restore runbook
├── documentation/            # Architecture, deployment, and operations docs
├── frontend/                 # React 19 + Vite + Tailwind CSS v4 + Motion boutique storefront & Admin UI
│   ├── public/               # Static logo, genuine catalogue images, robots.txt, sitemap.xml, _redirects
│   ├── src/
│   │   ├── components/       # animations, common, navigation, home, products, auth, admin
│   │   ├── config/           # centralized WhatsApp & business settings
│   │   ├── context/          # AuthContext, AdminAuthContext, CartContext, StoreSettingsContext
│   │   ├── pages/            # Home, About, Products, ProductDetail, Cart, Login, Signup, Account, admin/*
│   │   └── services/         # apiClient, authService, catalogueService, orderService, adminApi, whatsapp
│   ├── vercel.json           # Vercel SPA routing fallback & security headers
│   └── .env.example          # Frontend environment template
├── products/                 # Untouched original product photographs & logo
├── render.yaml               # Render full-stack deployment blueprint
└── README.md
```

---

## 2. Technology Stack

- **Frontend**: React 19, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite`), Motion (`motion/react`), React Router DOM v7, Lucide React.
- **Backend**: Python 3.12+, FastAPI, Uvicorn, SQLAlchemy 2.x, Alembic, Pydantic v2, PyJWT, bcrypt, httpx, psycopg (PostgreSQL driver).
- **Database**: PostgreSQL 15+ in production (SQLite permitted only for local dev/tests and explicitly blocked when `ENVIRONMENT=production`).
- **Media Storage**: Local disk (`STORAGE_BACKEND=local`) for development or persistent volumes; managed Cloudinary object storage (`STORAGE_BACKEND=cloudinary`) for stateless production hosts.

---

## 3. Local Development Setup

1. **Backend**:
   ```powershell
   Set-Location backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   Copy-Item .env.example .env
   ```
   Edit `backend/.env` with a local `DATABASE_URL` and a 32+ character `JWT_SECRET_KEY`. Then run:
   ```powershell
   alembic upgrade head
   python -m app.db.seed
   uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```

2. **Frontend**:
   ```powershell
   Set-Location frontend
   npm install
   Copy-Item .env.example .env
   npm run dev -- --host 127.0.0.1 --port 5173
   ```

---

## 4. Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Production Requirement |
| --- | --- | --- |
| `ENVIRONMENT` | `development`, `test`, or `production` | Must be `production` |
| `EXPOSE_DOCS` | Enable `/docs` and `/redoc` Swagger routes | Recommended `false` in prod |
| `DATABASE_URL` | SQLAlchemy DB URI (`postgresql+psycopg://...`) | Required; SQLite rejected |
| `JWT_SECRET_KEY` | HS256 signing secret | Required; min 32 random chars |
| `JWT_ALGORITHM` | Signing algorithm (`HS256`) | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | JWT lifetime in minutes | `30` (default) |
| `FRONTEND_URL` | Comma-separated allowed CORS origins | Explicit `https://...` origin(s); no `*` |
| `RATE_LIMIT_ENABLED` | Enable auth sliding-window rate limiter | `true` |
| `RATE_LIMIT_AUTH_MAX_ATTEMPTS` | Max login/register requests per IP/route window | `10` |
| `RATE_LIMIT_AUTH_WINDOW_SECONDS` | Rate-limit sliding window in seconds | `60` |
| `STORAGE_BACKEND` | `local` or `cloudinary` | `cloudinary` for stateless hosts |
| `UPLOAD_DIR` | Local disk directory when `STORAGE_BACKEND=local` | Persistent disk mount path |
| `MAX_UPLOAD_SIZE_BYTES` | Max image upload size in bytes (`5242880` = 5 MB) | `5242880` |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | Required if `STORAGE_BACKEND=cloudinary` |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Required if `STORAGE_BACKEND=cloudinary` |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Required if `STORAGE_BACKEND=cloudinary` |
| `CLOUDINARY_FOLDER` | Upload folder prefix | `manabhi-crafts/products` |

### Frontend (`frontend/.env`)

| Variable | Description |
| --- | --- |
| `VITE_API_URL` | Base URL of the deployed FastAPI backend (e.g. `https://api.yourdomain.com`, no trailing slash). |

---

## 5. Database Setup

Use a managed PostgreSQL 15+ service (such as Neon, Supabase, Render PostgreSQL, or Railway PostgreSQL) with SSL required:

```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/manabhi_crafts?sslmode=require
```

Monetary columns (`products.price`, `orders.subtotal`, `orders.paid_amount`, `order_items.unit_price_snapshot`, `order_items.item_total`) use exact `NUMERIC(10, 2)` / Python `Decimal`. Prices remain `NULL` ("Price on request") until an administrator sets confirmed values in the Admin Dashboard.

---

## 6. Migration Instructions

```powershell
Set-Location backend
alembic upgrade head
python -m app.db.seed
```

To verify current schema state:

```powershell
alembic current
```

Never run `alembic downgrade` directly on a live production database without first creating a `pg_dump` backup and testing on staging.

---

## 7. Admin Account Creation

No default or hardcoded admin credentials exist in the codebase. Create or promote an administrator securely via CLI:

```powershell
Set-Location backend
python -m app.cli.create_admin --email admin@yourdomain.com --name "Store Admin"
```

You will be prompted interactively for a strong password (minimum 8 chars with uppercase, lowercase, and numeric characters).

---

## 8. Testing Instructions

```powershell
# Backend automated test suite (19 tests covering auth, RBAC, orders, pricing, uploads, rate limiting, prod config)
Set-Location backend
.\.venv\Scripts\pytest.exe -v

# Frontend production build verification
Set-Location frontend
npm run build
```

---

## 9. Deployment Instructions

Frontend and backend are deployed as **two separate services**:

### Recommended Hosting Stack (Low-Cost / Free-Tier Compatible)

- **Frontend**: Vercel or Cloudflare Pages (static Vite SPA build with `frontend/vercel.json` or `frontend/public/_redirects` for React Router SPA fallback).
- **Backend API**: Render Web Service (Docker via `backend/Dockerfile` or `render.yaml`) or Railway / Fly.io.
  - *Free-tier note*: Render free web services spin down after inactivity (cold start delay) and have ephemeral local filesystems.
- **PostgreSQL**: Neon, Supabase, or Render PostgreSQL.
- **Image Storage**: Cloudinary (`STORAGE_BACKEND=cloudinary`) so uploaded product photographs survive backend restarts/redeploys.

### Step-by-Step Deployment Sequence

1. **Provision PostgreSQL** and note the `postgresql+psycopg://...` connection URI.
2. **Provision Cloudinary** (free tier) and copy `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`.
3. **Deploy Backend (`backend/`)**:
   - Build via `backend/Dockerfile` (or run `alembic upgrade head && python -m app.db.seed && uvicorn app.main:app --host 0.0.0.0 --port $PORT`).
   - Set `ENVIRONMENT=production`, `EXPOSE_DOCS=false`, `DATABASE_URL`, `JWT_SECRET_KEY`, `STORAGE_BACKEND=cloudinary`, Cloudinary vars, and initial `FRONTEND_URL`.
   - Verify `GET https://<your-api-domain>/health` returns HTTP `200` with `{"status":"ok","database":"connected"}`.
   - Run `python -m app.cli.create_admin --email ... --name ...` once in the backend runtime shell.
4. **Deploy Frontend (`frontend/`)**:
   - Set build command `npm ci && npm run build` and publish directory `dist`.
   - Set `VITE_API_URL=https://<your-api-domain>`.
   - Update `frontend/public/sitemap.xml` with your actual custom domain before publishing.
5. **Update Backend CORS**:
   - Update `FRONTEND_URL` on the backend to your exact production frontend domain (and custom domain if attached) without `*`.

---

## 10. Backup & Recovery Instructions

See [database/README.md](../database/README.md) for full `pg_dump` and `pg_restore` commands:

- Take a custom-format backup before any schema migration (`pg_dump --format=custom ...`).
- Enable automated daily snapshots on your PostgreSQL provider.
- Because product images use Cloudinary (`STORAGE_BACKEND=cloudinary`) and static catalog images live in Git (`frontend/public/images/`), database backups restore product records cleanly with working image URLs.

---

## 11. Known Limitations

1. **WhatsApp Enquiry Fulfillment & Payments**: Orders placed on `/cart` record a `pending` WhatsApp enquiry in PostgreSQL and open `wa.me` in a new tab. Online payment gateway integration (Razorpay/Stripe) is intentionally not implemented; admins manually mark orders confirmed/paid after customer confirmation.
2. **Password Reset Email Delivery**: The frontend login form notes that forgot-password email delivery requires future SMTP/transactional email provider setup.
3. **Single-Process Rate Limiting**: The built-in auth rate limiter uses thread-safe in-memory sliding windows, which resets on process restart and is per-worker. High-traffic multi-instance deployments should terminate rate limiting at Cloudflare/reverse-proxy or Redis.
4. **Official Catalogue Pricing**: Genuine product prices remain `null` ("Price on request") until configured by the store administrator via `/admin/products`.
5. **Environment Notes**: Initial automated visual inspection via Chrome DevTools could not connect in the development container (`DevToolsActivePort` missing), and live cloud deployment requires user hosting accounts and secrets.
