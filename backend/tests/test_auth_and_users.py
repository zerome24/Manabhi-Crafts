from sqlalchemy import select

from app.models.user import User


def register_and_get_token(client, *, name="Ananya Rao", email="ananya@example.com", phone="9876543210", password="CraftyPassword9"):
    res = client.post(
        "/api/auth/register",
        json={
            "full_name": name,
            "email": email,
            "phone": phone,
            "password": password,
        },
    )
    assert res.status_code == 201, res.text
    data = res.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    return data["access_token"]


def test_registration_hashes_password_and_rejects_duplicate(client, db_session):
    token = register_and_get_token(client)
    assert token

    user = db_session.scalar(select(User).where(User.email == "ananya@example.com"))
    assert user is not None
    assert user.hashed_password != "CraftyPassword9"
    assert user.hashed_password.startswith("$2")

    dup = client.post(
        "/api/auth/register",
        json={
            "full_name": "Another Name",
            "email": "ananya@example.com",
            "phone": "9876543211",
            "password": "CraftyPassword9",
        },
    )
    assert dup.status_code == 409


def test_login_and_invalid_credentials(client):
    register_and_get_token(client)

    ok = client.post(
        "/api/auth/login",
        json={"email": "ananya@example.com", "password": "CraftyPassword9"},
    )
    assert ok.status_code == 200
    assert "access_token" in ok.json()

    wrong_pw = client.post(
        "/api/auth/login",
        json={"email": "ananya@example.com", "password": "WrongPassword1"},
    )
    assert wrong_pw.status_code == 401

    unknown = client.post(
        "/api/auth/login",
        json={"email": "missing@example.com", "password": "CraftyPassword9"},
    )
    assert unknown.status_code == 401


def test_profile_retrieval_update_and_unauthorized_access(client):
    unauth = client.get("/api/users/me")
    assert unauth.status_code == 401

    bad_token = client.get(
        "/api/users/me",
        headers={"Authorization": "Bearer invalid.jwt.token"},
    )
    assert bad_token.status_code == 401

    token = register_and_get_token(client)
    headers = {"Authorization": f"Bearer {token}"}

    me = client.get("/api/users/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"] == "ananya@example.com"
    assert me.json()["phone"] == "9876543210"
    assert "hashed_password" not in me.json()

    updated = client.put(
        "/api/users/me",
        headers=headers,
        json={"full_name": "Ananya K. Rao", "phone": "+91 98765 43211"},
    )
    assert updated.status_code == 200
    assert updated.json()["full_name"] == "Ananya K. Rao"
    assert updated.json()["phone"] == "9876543211"


def test_user_addresses_crud_and_cross_user_authorization(client):
    token_a = register_and_get_token(client, email="usera@example.com")
    token_b = register_and_get_token(client, name="Rohan Verma", email="userb@example.com", phone="9876543212")

    headers_a = {"Authorization": f"Bearer {token_a}"}
    headers_b = {"Authorization": f"Bearer {token_b}"}

    created = client.post(
        "/api/users/me/addresses",
        headers=headers_a,
        json={
            "address_line": "14 Ivory Lane",
            "city": "Hyderabad",
            "state": "Telangana",
            "postal_code": "500001",
            "is_default": True,
        },
    )
    assert created.status_code == 201
    address_id = created.json()["id"]

    listed = client.get("/api/users/me/addresses", headers=headers_a)
    assert listed.status_code == 200
    assert len(listed.json()) == 1

    # User B cannot update or delete User A's address
    forbidden_update = client.put(
        f"/api/users/me/addresses/{address_id}",
        headers=headers_b,
        json={"city": "Mumbai"},
    )
    assert forbidden_update.status_code == 403

    forbidden_delete = client.delete(
        f"/api/users/me/addresses/{address_id}",
        headers=headers_b,
    )
    assert forbidden_delete.status_code == 403

    ok_delete = client.delete(f"/api/users/me/addresses/{address_id}", headers=headers_a)
    assert ok_delete.status_code == 204
