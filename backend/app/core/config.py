"""Application configuration loaded from environment variables."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    APP_NAME: str = "SecurePay"
    APP_ENV: str = "development"
    DEBUG: bool = True
    SECRET_KEY: str = "change-me-in-production"

    # Default falls back to a local SQLite database so the API can run with
    # zero infrastructure during development. Override via DATABASE_URL in .env.
    DATABASE_URL: str = "sqlite:///./securepay.db"

    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    REDIS_URL: str = "redis://localhost:6379/0"
    USE_REDIS: bool = False

    SIMULATE_INTERVAL_SECONDS: float = 3.0
    SIMULATE_ON_STARTUP: bool = True

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
