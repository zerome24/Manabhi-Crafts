from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables / .env file."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    PROJECT_NAME: str = "Manabhi Crafts API"
    API_V1_PREFIX: str = "/api"
    ENVIRONMENT: str = "development"  # development | test | production
    EXPOSE_DOCS: bool = True

    DATABASE_URL: str = ""
    JWT_SECRET_KEY: str = ""
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    FRONTEND_URL: str = "http://localhost:5173"

    RATE_LIMIT_ENABLED: bool = True
    RATE_LIMIT_AUTH_MAX_ATTEMPTS: int = 10
    RATE_LIMIT_AUTH_WINDOW_SECONDS: int = 60

    STORAGE_BACKEND: str = "local"  # local | cloudinary
    UPLOAD_DIR: str = "uploads"
    MAX_UPLOAD_SIZE_BYTES: int = 5 * 1024 * 1024

    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_FOLDER: str = "manabhi-crafts/products"

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT.strip().lower() == "production"


def validate_production_settings(settings: Settings) -> None:
    """Fail fast on unsafe configuration when running in production."""
    if not settings.is_production:
        return

    if not settings.DATABASE_URL:
        raise RuntimeError("DATABASE_URL must be configured in production.")
    if settings.DATABASE_URL.strip().lower().startswith("sqlite"):
        raise RuntimeError(
            "SQLite is not allowed as the production database. Configure a PostgreSQL DATABASE_URL."
        )
    if not settings.JWT_SECRET_KEY or len(settings.JWT_SECRET_KEY.strip()) < 32:
        raise RuntimeError(
            "JWT_SECRET_KEY must be at least 32 characters long in production."
        )
    if not settings.FRONTEND_URL.strip() or "*" in settings.FRONTEND_URL:
        raise RuntimeError(
            "FRONTEND_URL must specify explicit allowed origin(s) without wildcards in production."
        )
    backend = settings.STORAGE_BACKEND.strip().lower()
    if backend == "cloudinary":
        if not (
            settings.CLOUDINARY_CLOUD_NAME
            and settings.CLOUDINARY_API_KEY
            and settings.CLOUDINARY_API_SECRET
        ):
            raise RuntimeError(
                "Cloudinary credentials must all be configured when STORAGE_BACKEND=cloudinary."
            )


@lru_cache
def get_settings() -> Settings:
    return Settings()
