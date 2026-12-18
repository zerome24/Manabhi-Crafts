from decimal import Decimal
from sqlalchemy import select

from app.models.product import Product
from tests.test_auth_and_users import register_and_get_token


def test_categories_and_products_listing_search_filter_sort(client, db_session):
    cats = client.get("/api/categories")
    assert cats.status_code == 200
    assert len(cats.json()) == 4

    all_prods = client.get("/api/products")
    assert all_prods.status_code == 200
    body = all_prods.json()
    assert body["total"] == 11
    assert len(body["items"]) == 11

    featured = client.get("/api/products/featured")
    assert featured.status_code == 200
    assert len(featured.json()) == 4

    # Category filter
    bouquets = client.get("/api/products?category=handmade-bouquets")
    assert bouquets.status_code == 200
    assert bouquets.json()["total"] == 2
    assert all(p["category"]["slug"] == "handmade-bouquets" for p in bouquets.json()["items"])

    # Search filter
    tulip_search = client.get("/api/products?search=Tulip")
    assert tulip_search.status_code == 200
    assert tulip_search.json()["total"] >= 1
    assert any("Tulip" in p["name"] for p in tulip_search.json()["items"])

    # Inactive products are excluded
    inactive_prod = db_session.scalar(
        select(Product).where(Product.slug == "soccer-ball-keychain")
    )
    inactive_prod.is_active = False
    db_session.commit()

    after_deactivate = client.get("/api/products")
    assert after_deactivate.json()["total"] == 10
    assert client.get("/api/products/soccer-ball-keychain").status_code == 404


def test_product_detail_by_slug(client):
    res = client.get("/api/products/sky-blue-daisy-pot")
    assert res.status_code == 200
    data = res.json()
    assert data["name"] == "Sky Blue Daisy Flower Pot"
    assert data["price"] is None
    assert data["category"]["slug"] == "floral-creations"

    missing = client.get("/api/products/does-not-exist")
    assert missing.status_code == 404


def test_guest_order_unpriced_items_stay_pending(client):
    res = client.post(
        "/api/orders",
        json={
            "customer_name": "Guest Buyer",
            "delivery_address": "MG Road, Bengaluru",
            "additional_message": "Please wrap nicely",
            "order_source": "whatsapp_enquiry",
            "items": [
                {"product_slug": "sky-blue-daisy-pot", "quantity": 2},
                {"product_slug": "blush-tulip-bouquet", "quantity": 1},
            ],
        },
    )
    assert res.status_code == 201, res.text
    order = res.json()
    assert order["user_id"] is None
    assert order["status"] == "pending"
    assert order["order_source"] == "whatsapp_enquiry"
    assert order["subtotal"] is None
    assert order["requires_price_confirmation"] is True
    assert len(order["items"]) == 2
    assert order["items"][0]["unit_price_snapshot"] is None
    assert order["items"][0]["item_total"] is None


def test_server_side_decimal_price_validation_and_order_authorization(client, db_session):
    # Configure confirmed prices in DB for two products
    daisy = db_session.scalar(select(Product).where(Product.slug == "sky-blue-daisy-pot"))
    tulip = db_session.scalar(select(Product).where(Product.slug == "blush-tulip-bouquet"))
    daisy.price = Decimal("450.50")
    tulip.price = Decimal("300.00")
    db_session.commit()

    token_a = register_and_get_token(client, email="buyer1@example.com")
    token_b = register_and_get_token(client, email="buyer2@example.com", phone="9876543215")

    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    # Even if client sends bogus price/status fields, backend ignores them and computes from DB
    res = client.post(
        "/api/orders",
        headers=headers_a,
        json={
            "customer_name": "Ananya Rao",
            "delivery_address": "12 Ivory Lane, Hyderabad",
            "status": "confirmed",
            "items": [
                {"product_id": daisy.id, "quantity": 2, "unit_price_snapshot": "1.00"},
                {"product_id": tulip.id, "quantity": 1},
            ],
        },
    )
    assert res.status_code == 201, res.text
    order = res.json()
    assert order["status"] == "pending"
    assert Decimal(order["subtotal"]) == Decimal("1201.00")
    assert order["requires_price_confirmation"] is False
    order_id = order["id"]

    # User A sees own order
    my_orders = client.get("/api/orders", headers=headers_a)
    assert my_orders.status_code == 200
    assert len(my_orders.json()) == 1

    # User B cannot read User A's order
    forbidden = client.get(f"/api/orders/{order_id}", headers=headers_b)
    assert forbidden.status_code == 403

    # Unauthenticated cannot list orders
    assert client.get("/api/orders").status_code == 401


def test_reviews_relationships_and_constraints(client, db_session):
    daisy = db_session.scalar(select(Product).where(Product.slug == "sky-blue-daisy-pot"))
    token = register_and_get_token(client, email="reviewer@example.com")
    headers = {"Authorization": f"Bearer {token}"}

    created = client.post(
        "/api/reviews",
        headers=headers,
        json={
            "product_id": daisy.id,
            "rating": 5,
            "review_text": "Lovely handmade petals and careful wrapping.",
        },
    )
    assert created.status_code == 201

    # Duplicate review by same user on same product is rejected
    dup = client.post(
        "/api/reviews",
        headers=headers,
        json={
            "product_id": daisy.id,
            "rating": 4,
            "review_text": "Second attempt should fail.",
        },
    )
    assert dup.status_code == 409

    listed = client.get(f"/api/reviews/product/{daisy.id}")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
