from pydantic import BaseModel
from functools import lru_cache
import os

class Settings(BaseModel):
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./tinyemr.db")
    CORS_ORIGINS: str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
    APP_PORT: int = int(os.getenv("APP_PORT", "8000"))
    JWT_SECRET: str = os.getenv("JWT_SECRET", "please_change_me_very_secret")
    JWT_EXPIRE_MINUTES: int = int(os.getenv("JWT_EXPIRE_MINUTES", "120"))
    ADMIN_EMAIL: str | None = os.getenv("ADMIN_EMAIL")
    ADMIN_PASSWORD: str | None = os.getenv("ADMIN_PASSWORD")
    ADMIN_NAME: str | None = os.getenv("ADMIN_NAME", "Admin")

@lru_cache
def get_settings():
    return Settings()

settings = get_settings()
