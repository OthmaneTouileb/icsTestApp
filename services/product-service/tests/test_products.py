from jose import jwt
from app.core.config import settings
import datetime

def create_admin_token():
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)
    to_encode = {"exp": expire, "sub": "admin", "role": "admin"}
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.ALGORITHM)

def test_create_product(client):
    token = create_admin_token()
    response = client.post(
        "/products",
        json={"name": "Laptop", "price": 999.99, "stock": 10},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert data["name"] == "Laptop"
    assert data["price"] == 999.99

def test_get_products(client):
    # Ensure one product exists (from previous test or create new one)
    # Since tests might run in any order, isolated tests are better, but for simplicity here we rely on shared DB or we create one here too
    # Let's check length, if 0 create one. (Wait, client scope is module but db cleanup?)
    # conftest cleans up db file at teardown.
    
    response = client.get("/products")
    data = response.json()
    if len(data) == 0:
         token = create_admin_token()
         client.post(
            "/products",
            json={"name": "Laptop", "price": 999.99, "stock": 10},
            headers={"Authorization": f"Bearer {token}"}
        )
         response = client.get("/products")
         data = response.json()

    assert response.status_code == 200
    assert len(data) >= 1
    assert data[0]["name"] == "Laptop"
