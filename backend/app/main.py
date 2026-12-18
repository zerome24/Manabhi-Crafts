from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import inspect, text
from sqlalchemy.exc import SQLAlchemyError

from app.api.routes import (
    admin,
    auth,
    categories,
    orders,
    products,
    reviews,
    settings as settings_route,
    users,
)
from app.core.config import get_settings, validate_production_settings
from app.db.session import SessionLocal, engine, get_db
from app.services.seed_service import seed_catalogue
from app.services.storage_service import get_upload_root

logger = logging.getLogger("manabhi_crafts.api")


@asynccontextmanager
async def lifespan(_: FastAPI):
    app_settings = get_settings()
    validate_production_settings(app_settings)

    # Seed genuine catalogue categories & products if database is configured and migrated
    if SessionLocal is not None and engine is not None:
        if inspect(engine).has_table("categories") and inspect(engine).has_table("products"):
            db = SessionLocal()
            try:
                seed_catalogue(db)
            finally:
                db.close()
    yield


def create_app() -> FastAPI:
    app_settings = get_settings()
    validate_production_settings(app_settings)

    show_docs = not app_settings.is_production or app_settings.EXPOSE_DOCS

    app = FastAPI(
        title=app_settings.PROJECT_NAME,
        version="1.0.0",
        lifespan=lifespan,
        docs_url="/docs" if show_docs else None,
        redoc_url="/redoc" if show_docs else None,
        openapi_url="/openapi.json" if show_docs else None,
    )

    allowed_origins = [
        origin.strip()
        for origin in app_settings.FRONTEND_URL.split(",")
        if origin.strip()
    ]
    if allowed_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=allowed_origins,
            allow_credentials=True,
            allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
            allow_headers=["Authorization", "Content-Type"],
        )

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault(
            "Referrer-Policy", "strict-origin-when-cross-origin"
        )
        response.headers.setdefault(
            "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
        )
        return response

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception):
        logger.exception("Unhandled error on %s %s", request.method, request.url.path)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={"detail": "An unexpected internal error occurred."},
        )

    # Serve uploaded product images when local disk storage is enabled
    if app_settings.STORAGE_BACKEND.strip().lower() == "local":
        upload_root = get_upload_root()
        app.mount("/uploads", StaticFiles(directory=str(upload_root)), name="uploads")

    prefix = app_settings.API_V1_PREFIX
    app.include_router(auth.router, prefix=prefix)
    app.include_router(users.router, prefix=prefix)
    app.include_router(categories.router, prefix=prefix)
    app.include_router(products.router, prefix=prefix)
    app.include_router(orders.router, prefix=prefix)
    app.include_router(reviews.router, prefix=prefix)
    app.include_router(settings_route.router, prefix=prefix)
    app.include_router(admin.router, prefix=prefix)

    @app.get("/health", tags=["Health"])
    def health_check(request: Request):
        override = request.app.dependency_overrides.get(get_db)
        if override is not None:
            gen = override()
            db = next(gen)
            try:
                db.execute(text("SELECT 1"))
                return {"status": "ok", "database": "connected"}
            except SQLAlchemyError:
                return JSONResponse(
                    status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                    content={"status": "degraded", "database": "unavailable"},
                )
            finally:
                try:
                    next(gen, None)
                except StopIteration:
                    pass

        if SessionLocal is None:
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"status": "degraded", "database": "not_configured"},
            )

        db = SessionLocal()
        try:
            db.execute(text("SELECT 1"))
            return {"status": "ok", "database": "connected"}
        except SQLAlchemyError:
            return JSONResponse(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                content={"status": "degraded", "database": "unavailable"},
            )
        finally:
            db.close()

    return app


app = create_app()
