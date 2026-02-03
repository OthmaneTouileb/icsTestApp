from unittest.mock import patch, AsyncMock
from jose import jwt
from app.core.config import settings
import datetime
import uuid

def create_user_token(user_id):
    expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)
    to_encode = {"exp": expire, "sub": str(user_id), "role": "user"}
    return jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.ALGORITHM)

@patch("app.services.product_client.ProductService.get_product", new_callable=AsyncMock)
def test_create_order(mock_get_product, client):
    user_id = uuid.uuid4()
    product_id = uuid.uuid4()
    
    # Mock product response
    mock_get_product.return_value = {
        "id": str(product_id),
        "name": "Laptop",
        "price": 100.0,
        "stock": 10
    }
    
    token = create_user_token(user_id)
    response = client.post(
        "/orders",
        json={"items": [{"product_id": str(product_id), "quantity": 2}]},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    data = response.json()
    assert float(data["total_price"]) == 200.0
    assert data["status"] == "created"

def test_get_orders(client):
    user_id = uuid.uuid4()
    token = create_user_token(user_id)
    response = client.get("/orders", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 200
    assert isinstance(response.json(), list)
