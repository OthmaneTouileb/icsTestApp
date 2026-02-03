from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import time
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from app.api import products

app = FastAPI(title="Product Service", openapi_url="/openapi.json", docs_url="/docs")

# CORS
origins = ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request ID & Logging Middleware
class RequestIDMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        response.headers["X-Process-Time"] = str(process_time)
        return response

app.add_middleware(RequestIDMiddleware)

app.include_router(products.router, prefix="/products", tags=["products"])

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "product-service"}

@app.get("/")
def root():
    return {"message": "Product Service is running"}
