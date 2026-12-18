from datetime import timedelta
import io

import pytest

from app.core.config import Settings, validate_production_settings
from app.core.rate_limit import reset_rate_limiter
from app.core.security import create_access_token, hash_password
from app.models.user import User


def _create_admin_user(db_session, email="secadmin@example.com"):
    admin = User(
        full_name="Security Admin",
        email=email,
        phone="9876543210",
        hashed_password=hash_password("AdminPass123"),
        role="admin",
        is_active=True,
    )
    db_session.add(admin)
    db_session.commit()
    db_session.refresh(admin)
    return admin


def test_health_and_security_headers(client):
    res = client.get("/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "database": "connected"}
    assert res.headers.get("X-Content-Type-Options") == "nosniff"
    assert res.headers.get("X-Frame-Options") == "DENY"
    assert res.headers.get("Referrer-Policy") == "strict-origin-when-cross-origin"


def test_inactive_user_blocked_at_customer_login_and_expired_jwt_rejected(client, db_session):
    user = User(
        full_name="Disabled User",
        email="disabled@example.com",
        phone="9876500001",
        hashed_password=hash_password("SecretPass123"),
        role="customer",
        is_active=False,
    )
    db_session.add(user)
    db_session.commit()
    db_session.refresh(user)

    login_res = client.post(
        "/api/auth/login",
        json={"email": "disabled@example.com", "password": "SecretPass123"},
    )
    assert login_res.status_code == 403

    expired_token = create_access_token(
        subject=user.id,
        role="customer",
        expires_delta=timedelta(minutes=-5),
    )
    me_res = client.get(
        "/api/users/me",
        headers={"Authorization": f"Bearer {expired_token}"},
    )
    assert me_res.status_code == 401

    bad_res = client.get(
        "/api/users/me",
        headers={"Authorization": "Bearer not.a.valid.jwt"},
    )
    assert bad_res.status_code == 401


def test_auth_rate_limiting_returns_429(client):
    reset_rate_limiter()
    # Default limit is 10 per 60s
    for _ in range(10):
        res = client.post(
            "/api/auth/login",
            json={"email": "nobody@example.com", "password": "WrongPassword1"},
        )
        assert res.status_code == 401

    limited = client.post(
        "/api/auth/login",
        json={"email": "nobody@example.com", "password": "WrongPassword1"},
    )
    assert limited.status_code == 429
    assert "Retry-After" in limited.headers
    reset_rate_limiter()


def test_unsafe_urls_and_invalid_image_upload_rejected(client, db_session):
    admin = _create_admin_user(db_session)
    token = create_access_token(subject=admin.id, role="admin")
    headers = {"Authorization": f"Bearer {token}"}

    cat_res = client.get("/api/categories")
    category_id = cat_res.json()[0]["id"]

    xss_product = client.post(
        "/api/admin/products",
        headers=headers,
        json={
            "name": "Unsafe Image Product",
            "slug": "unsafe-image-product",
            "category_id": category_id,
            "image_url": "javascript:alert(1)",
        },
    )
    assert xss_product.status_code == 422

    xss_settings = client.put(
        "/api/admin/settings",
        headers=headers,
        json={
            "store_name": "MANABHI CRAFTS",
            "store_description": "Handmade crafts",
            "whatsapp_number": "919177805777",
            "instagram_url": "javascript:alert(1)",
            "logo_url": "/images/logo/manabhi-logo.png",
        },
    )
    assert xss_settings.status_code == 422

    fake_jpg = client.post(
        "/api/admin/uploads/product-image",
        headers=headers,
        files={
            "file": (
                "exploit.jpg",
                io.BytesIO(b"MZ_THIS_IS_NOT_A_REAL_JPEG_IMAGE_PAYLOAD"),
                "image/jpeg",
            )
        },
    )
    assert fake_jpg.status_code == 400


def test_cancelled_order_cannot_be_marked_paid_and_empty_item_rejected(client, db_session):
    admin = _create_admin_user(db_session, email="ordersadmin@example.com")
    token = create_access_token(subject=admin.id, role="admin")
    headers = {"Authorization": f"Bearer {token}"}

    bad_order = client.post(
        "/api/orders",
        json={
            "customer_name": "Guest Tester",
            "delivery_address": "123 Craft Lane, Hyderabad",
            "items": [{"quantity": 1}],
        },
    )
    assert bad_order.status_code == 422

    prod_id = client.get("/api/products").json()["items"][0]["id"]
    order_res = client.post(
        "/api/orders",
        json={
            "customer_name": "Guest Tester",
            "delivery_address": "123 Craft Lane, Hyderabad",
            "items": [{"product_id": prod_id, "quantity": 1}],
        },
    )
    assert order_res.status_code == 201
    order_id = order_res.json()["id"]

    cancel_res = client.patch(
        f"/api/admin/orders/{order_id}/status",
        headers=headers,
        json={"status": "cancelled", "note": "Customer requested cancellation"},
    )
    assert cancel_res.status_code == 200

    pay_res = client.patch(
        f"/api/admin/orders/{order_id}/payment",
        headers=headers,
        json={"is_paid": True, "paid_amount": "500.00"},
    )
    assert pay_res.status_code == 400


def test_production_settings_validation():
    with pytest.raises(RuntimeError, match="SQLite is not allowed"):
        validate_production_settings(
            Settings(
                ENVIRONMENT="production",
                DATABASE_URL="sqlite:///./manabhi_local.db",
                JWT_SECRET_KEY="a" * 40,
                FRONTEND_URL="https://shop.example.com",
            )
        )

    with pytest.raises(RuntimeError, match="JWT_SECRET_KEY"):
        validate_production_settings(
            Settings(
                ENVIRONMENT="production",
                DATABASE_URL="postgresql+psycopg://user:pass@localhost:5432/manabhi",
                JWT_SECRET_KEY="too-short",
                FRONTEND_URL="https://shop.example.com",
            )
        )

    with pytest.raises(RuntimeError, match="FRONTEND_URL"):
        validate_production_settings(
            Settings(
                ENVIRONMENT="production",
                DATABASE_URL="postgresql+psycopg://user:pass@localhost:5432/manabhi",
                JWT_SECRET_KEY="a" * 40,
                FRONTEND_URL="*",
            )
        )

    validate_production_settings(
        Settings(
            ENVIRONMENT="production",
            DATABASE_URL="postgresql+psycopg://user:pass@db.example.com:5432/manabhi",
            JWT_SECRET_KEY="a" * 48,
            FRONTEND_URL="https://shop.example.com",
        )
    )
