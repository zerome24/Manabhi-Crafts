from decimal import Decimal
import io
from sqlalchemy import select

from app.core.security import hash_password
from app.models.product import Product
from app.models.user import User
from tests.test_auth_and_users import register_and_get_token


def create_admin_and_get_headers(client, db_session, *, email="admin@example.com", password="AdminStrong9"):
    admin = User(
        full_name="Store Administrator",
        email=email,
        phone="9876500001",
        hashed_password=hash_password(password),
        role="admin",
        is_active=True,
    )
    db_session.add(admin)
    db_session.commit()

    res = client.post(
        "/api/admin/auth/login",
        json={"email": email, "password": password},
    )
    assert res.status_code == 200, res.text
    token = res.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_admin_auth_and_customer_authorization_rejection(client, db_session):
    # Unauthenticated request rejected
    assert client.get("/api/admin/dashboard").status_code == 401

    # Regular customer cannot log into /api/admin/auth/login or access admin endpoints
    customer_token = register_and_get_token(client, email="shopper@example.com")
    customer_headers = {"Authorization": f"Bearer {customer_token}"}

    denied_login = client.post(
        "/api/admin/auth/login",
        json={"email": "shopper@example.com", "password": "CraftyPassword9"},
    )
    assert denied_login.status_code == 403

    assert client.get("/api/admin/dashboard", headers=customer_headers).status_code == 403
    assert client.get("/api/admin/products", headers=customer_headers).status_code == 403
    assert client.get("/api/admin/orders", headers=customer_headers).status_code == 403
    assert client.get("/api/admin/customers", headers=customer_headers).status_code == 403
    assert client.get("/api/admin/settings", headers=customer_headers).status_code == 403

    # Authorized admin succeeds
    admin_headers = create_admin_and_get_headers(client, db_session)
    me = client.get("/api/admin/auth/me", headers=admin_headers)
    assert me.status_code == 200
    assert me.json()["role"] == "admin"


def test_admin_product_crud_and_image_upload(client, db_session, tmp_path, monkeypatch):
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path))
    from app.core.config import get_settings

    get_settings.cache_clear()
    admin_headers = create_admin_and_get_headers(client, db_session)

    # Reject non-image upload
    bad_upload = client.post(
        "/api/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("evil.txt", io.BytesIO(b"not an image"), "text/plain")},
    )
    assert bad_upload.status_code == 400

    # Reject spoofed MIME with non-image bytes
    spoofed = client.post(
        "/api/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("fake.png", io.BytesIO(b"not really png bytes"), "image/png")},
    )
    assert spoofed.status_code == 400

    # Valid PNG upload succeeds
    valid_png = b"\x89PNG\r\n\x1a\n" + b"\x00" * 32
    ok_upload = client.post(
        "/api/admin/uploads/product-image",
        headers=admin_headers,
        files={"file": ("craft.png", io.BytesIO(valid_png), "image/png")},
    )
    assert ok_upload.status_code == 200, ok_upload.text
    uploaded_url = ok_upload.json()["url"]
    assert uploaded_url.startswith("/uploads/products/")

    # Create product with nullable price, then update price & toggle active
    cats = client.get("/api/admin/categories", headers=admin_headers).json()
    cat_id = cats[0]["id"]

    created = client.post(
        "/api/admin/products",
        headers=admin_headers,
        json={
            "name": "Lavender Ribbon Pot",
            "slug": "lavender-ribbon-pot",
            "description": "Handmade lavender blooms.",
            "price": None,
            "category_id": cat_id,
            "image_url": uploaded_url,
            "is_featured": True,
            "is_active": True,
        },
    )
    assert created.status_code == 201, created.text
    prod_id = created.json()["id"]
    assert created.json()["price"] is None

    updated = client.put(
        f"/api/admin/products/{prod_id}",
        headers=admin_headers,
        json={"price": "599.00", "name": "Lavender Ribbon Pot Deluxe"},
    )
    assert updated.status_code == 200
    assert Decimal(updated.json()["price"]) == Decimal("599.00")

    toggled = client.patch(
        f"/api/admin/products/{prod_id}/toggle-active",
        headers=admin_headers,
    )
    assert toggled.status_code == 200
    assert toggled.json()["is_active"] is False

    # Inactive product hidden from public storefront
    assert client.get("/api/products/lavender-ribbon-pot").status_code == 404

    # Delete unreferenced product succeeds
    deleted = client.delete(f"/api/admin/products/{prod_id}", headers=admin_headers)
    assert deleted.status_code == 204
    get_settings.cache_clear()


def test_admin_category_crud_and_safe_deletion(client, db_session):
    admin_headers = create_admin_and_get_headers(client, db_session)

    cat_a = client.post(
        "/api/admin/categories",
        headers=admin_headers,
        json={"name": "Seasonal Gifts", "slug": "seasonal-gifts", "description": "Festive crafts"},
    )
    assert cat_a.status_code == 201
    cat_a_id = cat_a.json()["id"]

    # Deleting a category with products fails without reassignment
    cats = client.get("/api/admin/categories", headers=admin_headers).json()
    non_empty_cat = next(c for c in cats if c["product_count"] > 0)
    blocked = client.delete(f"/api/admin/categories/{non_empty_cat['id']}", headers=admin_headers)
    assert blocked.status_code == 409

    # Deleting empty category succeeds
    ok_del = client.delete(f"/api/admin/categories/{cat_a_id}", headers=admin_headers)
    assert ok_del.status_code == 204


def test_admin_orders_dashboard_revenue_customers_and_settings(client, db_session):
    admin_headers = create_admin_and_get_headers(client, db_session)
    customer_token = register_and_get_token(client, email="customer1@example.com")
    customer_headers = {"Authorization": f"Bearer {customer_token}"}

    # Set a price on one product and create a WhatsApp enquiry order
    daisy = db_session.scalar(select(Product).where(Product.slug == "sky-blue-daisy-pot"))
    daisy.price = Decimal("500.00")
    db_session.commit()

    order_res = client.post(
        "/api/orders",
        headers=customer_headers,
        json={
            "customer_name": "Ananya Rao",
            "customer_phone": "9876543210",
            "delivery_address": "14 Ivory Lane, Hyderabad",
            "order_source": "whatsapp_enquiry",
            "items": [{"product_id": daisy.id, "quantity": 2}],
        },
    )
    assert order_res.status_code == 201
    order_id = order_res.json()["id"]

    # Before payment confirmation, confirmed_revenue MUST be 0.00
    dash_before = client.get("/api/admin/dashboard", headers=admin_headers).json()
    assert dash_before["total_orders"] == 1
    assert dash_before["pending_orders"] == 1
    assert Decimal(dash_before["confirmed_revenue"]) == Decimal("0.00")

    # Confirm status -> still unpaid, so revenue remains 0.00
    status_res = client.patch(
        f"/api/admin/orders/{order_id}/status",
        headers=admin_headers,
        json={"status": "confirmed", "note": "Confirmed on WhatsApp"},
    )
    assert status_res.status_code == 200
    assert status_res.json()["status"] == "confirmed"
    assert len(status_res.json()["status_history"]) == 2

    dash_unpaid = client.get("/api/admin/dashboard", headers=admin_headers).json()
    assert dash_unpaid["confirmed_orders"] == 1
    assert Decimal(dash_unpaid["confirmed_revenue"]) == Decimal("0.00")

    # Confirm payment -> now revenue reflects confirmed payment amount
    pay_res = client.patch(
        f"/api/admin/orders/{order_id}/payment",
        headers=admin_headers,
        json={"is_paid": True, "paid_amount": "1000.00"},
    )
    assert pay_res.status_code == 200
    assert pay_res.json()["is_paid"] is True

    dash_paid = client.get("/api/admin/dashboard", headers=admin_headers).json()
    assert Decimal(dash_paid["confirmed_revenue"]) == Decimal("1000.00")
    assert dash_paid["paid_orders_count"] == 1

    # Customer list & detail must not expose hashed_password
    customers = client.get("/api/admin/customers", headers=admin_headers).json()
    assert customers["total"] == 1
    cust_id = customers["items"][0]["id"]
    cust_detail = client.get(f"/api/admin/customers/{cust_id}", headers=admin_headers).json()
    assert "hashed_password" not in cust_detail
    assert len(cust_detail["orders"]) == 1

    # Store settings update reflects in public /api/settings
    upd_settings = client.put(
        "/api/admin/settings",
        headers=admin_headers,
        json={
            "store_name": "MANABHI CRAFTS",
            "store_description": "Handmade with love.",
            "whatsapp_number": "919177805777",
            "contact_email": "studio@manabhicrafts.example",
            "instagram_url": "https://www.instagram.com/manabhi.crafts/",
            "logo_url": "/images/logo/manabhi-logo.png",
        },
    )
    assert upd_settings.status_code == 200
    public_settings = client.get("/api/settings").json()
    assert public_settings["whatsapp_number"] == "919177805777"
    assert public_settings["contact_email"] == "studio@manabhicrafts.example"
