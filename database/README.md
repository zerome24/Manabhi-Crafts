# Manabhi Crafts — Database & Storage Guide

All database schema definitions and migrations are managed via **SQLAlchemy 2.x** (`backend/app/models/`) and **Alembic** (`backend/alembic/`).

## Core Tables

- `users`: Customer and admin accounts (`id`, `full_name`, `email`, `phone`, `hashed_password`, `role`, `is_active`, `created_at`, `updated_at`)
- `categories`: Product categories (`id`, `name`, `slug`, `description`)
- `products`: Catalogue items (`id`, `name`, `slug`, `description`, `price` nullable `NUMERIC(10,2)`, `category_id`, `image_url`, `secondary_image_url`, `badge`, `dimensions`, `craft_note`, `is_featured`, `is_active`, `created_at`, `updated_at`)
- `addresses`: Saved customer delivery addresses (`id`, `user_id`, `address_line`, `city`, `state`, `postal_code`, `is_default`)
- `orders`: Customer and guest orders / WhatsApp enquiries (`id`, `user_id` nullable, `customer_name`, `customer_phone`, `delivery_address`, `additional_message`, `subtotal` nullable `NUMERIC(10,2)`, `status`, `order_source`, `is_paid`, `paid_amount` nullable `NUMERIC(10,2)`, `paid_at`, `created_at`)
- `order_items`: Order line snapshots (`id`, `order_id`, `product_id`, `product_name_snapshot`, `unit_price_snapshot` nullable `NUMERIC(10,2)`, `quantity`, `item_total` nullable `NUMERIC(10,2)`)
- `order_status_history`: Audit trail of order status & payment updates (`id`, `order_id`, `from_status`, `to_status`, `changed_by_admin_id`, `note`, `created_at`)
- `reviews`: Product reviews (`id`, `user_id`, `product_id`, `rating`, `review_text`, `created_at`)
- `store_settings`: Singleton storefront configuration (`id`, `store_name`, `store_description`, `whatsapp_number`, `contact_email`, `instagram_url`, `logo_url`, `updated_at`)

## Production PostgreSQL Setup & Migrations

1. Provision a managed PostgreSQL 15+ instance (Supabase, Neon, Render PostgreSQL, or Railway PostgreSQL) with SSL enabled (`?sslmode=require`).
2. Set `ENVIRONMENT=production` and `DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST:5432/DBNAME?sslmode=require` in backend environment variables. (SQLite is explicitly blocked when `ENVIRONMENT=production`.)
3. Apply migrations and seed initial catalogue records:

```powershell
Set-Location backend
alembic upgrade head
python -m app.db.seed
```

4. Create the initial admin user securely:

```powershell
python -m app.cli.create_admin --email admin@yourdomain.com --name "Store Admin"
```

## Persistent Image Storage Readiness

- **Local Development / Persistent Disk**: `STORAGE_BACKEND=local` saves uploads to `UPLOAD_DIR/products` and serves them via `/uploads`. Use only if your host mounts a persistent disk volume across deployments.
- **Managed Cloud Object Storage (Recommended)**: Set `STORAGE_BACKEND=cloudinary` with `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` so uploaded photographs persist in managed CDN storage across stateless container restarts.

## Backup & Restore Procedure (PostgreSQL)

Always back up PostgreSQL before running migrations or schema changes in production.

### Create Encrypted / Compressed Backup

```bash
pg_dump --format=custom --no-owner --no-privileges --dbname="$DATABASE_URL" --file="manabhi_backup_$(date +%Y%m%d_%H%M%S).dump"
```

### Restore Backup to Fresh PostgreSQL Database

```bash
pg_restore --clean --if-exists --no-owner --no-privileges --dbname="$TARGET_DATABASE_URL" manabhi_backup_YYYYMMDD_HHMMSS.dump
```

### Backup Checklist

- Schedule daily automated snapshots on your managed PostgreSQL provider (Neon/Supabase/Render).
- Retain off-host compressed `pg_dump` backups before running `alembic upgrade head`.
- Never test destructive migration downgrades directly against live production data; test on a restored staging clone first.
