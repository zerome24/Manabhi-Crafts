"""Standalone seed runner: python -m app.db.seed"""

from app.db.session import SessionLocal
from app.services.seed_service import seed_catalogue


def main() -> None:
    if SessionLocal is None:
        raise RuntimeError("DATABASE_URL is not configured.")
    db = SessionLocal()
    try:
        seed_catalogue(db)
        print("Manabhi Crafts catalogue seeded successfully.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
