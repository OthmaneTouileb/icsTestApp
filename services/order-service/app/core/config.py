from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "MiniShop Order Service"
    DATABASE_URL: str
    PRODUCT_SERVICE_URL: str
    JWT_SECRET: str
    ALGORITHM: str = "HS256"

    class Config:
        case_sensitive = True
        env_file = ".env"

settings = Settings()
