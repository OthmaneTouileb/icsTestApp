import httpx
from typing import Optional, Dict, Any
from app.core.config import settings

class ProductService:
    @staticmethod
    async def get_product(product_id: str) -> Optional[Dict[str, Any]]:
        async with httpx.AsyncClient() as client:
            try:
                # Assuming product service URL is set without trailing slash, appending path
                # Clean up URL if needed (should be handled in settings or env)
                url = f"{settings.PRODUCT_SERVICE_URL}/products/{product_id}"
                response = await client.get(url, timeout=5.0)
                if response.status_code == 200:
                    return response.json()
                return None
            except httpx.RequestError:
                return None
