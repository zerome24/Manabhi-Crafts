# Manabhi Crafts — Backend API

FastAPI + PostgreSQL + SQLAlchemy 2.x + Alembic backend for Manabhi Crafts.

## Setup

1. Create and activate the virtual environment:

   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

2. Configure environment variables:

   Copy `.env.example` to `.env` and fill in your local PostgreSQL connection string and a secure `JWT_SECRET_KEY`:

   ```env
   DATABASE_URL=postgresql+psycopg://postgres:YOUR_PASSWORD@localhost:5432/manabhi_crafts
   JWT_SECRET_KEY=REPLACE_WITH_LONG_RANDOM_SECRET
   JWT_ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   FRONTEND_URL=http://localhost:5173
   ```

3. Run Alembic database migrations:

   ```powershell
   alembic upgrade head
   ```

4. Seed initial categories, genuine products, and default store settings:

   ```powershell
   python -m app.db.seed
   ```

5. Create an initial administrator account (secure interactive password prompt):

   ```powershell
   python -m app.cli.create_admin --email admin@manabhicrafts.example --name "Store Admin"
   ```

6. Start the development server:

   ```powershell
   uvicorn app.main:app --reload --port 8000
   ```

7. Run the automated test suite:

   ```powershell
   pytest -v
   ```
