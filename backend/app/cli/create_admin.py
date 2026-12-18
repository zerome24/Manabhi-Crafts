"""
Secure management command to create an initial administrator account.

Usage:
    python -m app.cli.create_admin --email admin@example.com --name "Store Admin"
"""
import argparse
import getpass
import re
import sys

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import SessionLocal
from app.models.user import User


def _validate_password(password: str) -> None:
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters long.")
    if not re.search(r"[A-Z]", password):
        raise ValueError("Password must include an uppercase letter.")
    if not re.search(r"[a-z]", password):
        raise ValueError("Password must include a lowercase letter.")
    if not re.search(r"\d", password):
        raise ValueError("Password must include a number.")


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Create or promote a Manabhi Crafts administrator account."
    )
    parser.add_argument("--email", required=True, help="Admin email address")
    parser.add_argument("--name", required=True, help="Admin full name")
    parser.add_argument("--phone", default=None, help="Optional phone number")
    parser.add_argument(
        "--password",
        default=None,
        help="Optional password (omit to enter interactively via secure prompt)",
    )
    args = parser.parse_args()

    if SessionLocal is None:
        print("Error: DATABASE_URL is not configured.", file=sys.stderr)
        return 1

    password = args.password or getpass.getpass("Enter admin password: ")
    if not args.password:
        confirm = getpass.getpass("Confirm admin password: ")
        if password != confirm:
            print("Error: Passwords do not match.", file=sys.stderr)
            return 1

    try:
        _validate_password(password)
    except ValueError as err:
        print(f"Error: {err}", file=sys.stderr)
        return 1

    email = args.email.strip().lower()
    db = SessionLocal()
    try:
        existing = db.scalar(select(User).where(User.email == email))
        if existing is not None:
            existing.full_name = args.name.strip()
            existing.role = "admin"
            existing.is_active = True
            existing.hashed_password = hash_password(password)
            if args.phone:
                existing.phone = args.phone.strip()
            db.add(existing)
            db.commit()
            print(f"Updated and promoted admin account: {email}")
        else:
            admin = User(
                full_name=args.name.strip(),
                email=email,
                phone=args.phone.strip() if args.phone else None,
                hashed_password=hash_password(password),
                role="admin",
                is_active=True,
            )
            db.add(admin)
            db.commit()
            print(f"Created admin account: {email}")
        return 0
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())
