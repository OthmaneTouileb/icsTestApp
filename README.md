# MiniShop - Microservices E-commerce

A full-stack microservices application containing 3 backend services and 1 frontend.

## Architecture

- **User Service (8001)**: User registration, login (JWT), profile. Postgres DB.
- **Product Service (8002)**: Product catalog CRUD. Postgres DB. Validates JWT.
- **Order Service (8003)**: Order creation, history. Postgres DB. Checks stock via Product Service.
- **Frontend (5173)**: React + Vite + TypeScript.

## Setup & Running (Docker - Recommended)

**Prerequisites:** Docker and Docker Compose.

1.  **Clone/Open** the `minishop` directory.
2.  **Run with Docker Compose:**
    ```bash
    docker compose up --build
    ```
    This will build all images and start services + databases.
    The backend services execute Alembic migrations automatically on startup.
3.  **Access Frontend:** `http://localhost:5173`
4.  **Access APIs:**
    - User Service Docs: `http://localhost:8001/docs`
    - Product Service Docs: `http://localhost:8002/docs`
    - Order Service Docs: `http://localhost:8003/docs`

## Setup & Running (Local - Manual)

If you cannot use Docker, you can run each service individually.
**Prerequisites:** Python 3.11+, Node.js 18+, PostgreSQL (running locally).

1.  **Databases**: Create 3 local databases: `user_db`, `product_db`, `order_db`.
2.  **User Service**:
    ```bash
    cd services/user-service
    pip install -r requirements.txt
    # Update .env with your local DB credentials if different
    alembic upgrade head
    uvicorn app.main:app --port 8001 --reload
    ```
3.  **Product Service**:
    ```bash
    cd services/product-service
    pip install -r requirements.txt
    # Update .env with your local DB credentials if different
    alembic upgrade head
    uvicorn app.main:app --port 8002 --reload
    ```
4.  **Order Service**:
    ```bash
    cd services/order-service
    pip install -r requirements.txt
    # Update .env with your local DB credentials if different
    alembic upgrade head
    uvicorn app.main:app --port 8003 --reload
    ```
5.  **Frontend**:
    ```bash
    cd frontend
    npm install
    npm run dev
    ```

## Initial Setup Hints
- **Admin User**: Setup manually via database or add a script if needed for product management.
    - To create an admin token for testing APIs manually, you can use the secret key `supersecretkey_change_me_in_production` (User) or `supersecretkey_change_me_in_production` (Product/Order shared).

## Environment Variables
Defined in `docker-compose.yml` and `.env` files within services.
- `JWT_SECRET`: Shared secret for token validation.
- `DATABASE_URL`: Connection string for Postgres.
