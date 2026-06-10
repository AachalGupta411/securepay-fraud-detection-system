"""FastAPI application entrypoint for SecurePay."""

from __future__ import annotations

import asyncio
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import api_router
from app.api.routes import websocket as websocket_routes
from app.core.config import settings
from app.db.migrate import run as run_migrations
from app.db.session import Base, SessionLocal, engine
from app.models import User  # noqa: F401 - register models
from app.services.ml_model import ml_service
from app.services.simulator import simulator_loop

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s - %(message)s",
)
logger = logging.getLogger(__name__)


def _ensure_seed_data() -> None:
    """If the database is empty, seed it with a small starter dataset."""
    from scripts.seed_data import seed  # local import to avoid circular deps

    db = SessionLocal()
    try:
        if db.query(User).count() == 0:
            logger.info("Empty database detected - seeding starter dataset")
            seed(db, n_users=200, n_transactions=2000)
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    run_migrations(engine)
    _ensure_seed_data()
    ml_service.warmup()

    stop_event = asyncio.Event()
    sim_task: asyncio.Task | None = None
    if settings.SIMULATE_ON_STARTUP:
        sim_task = asyncio.create_task(
            simulator_loop(settings.SIMULATE_INTERVAL_SECONDS, stop_event)
        )

    try:
        yield
    finally:
        stop_event.set()
        if sim_task is not None:
            sim_task.cancel()
            try:
                await sim_task
            except (asyncio.CancelledError, Exception):  # noqa: BLE001
                pass


app = FastAPI(
    title="SecurePay Fraud Detection API",
    version="1.0.0",
    description="Real-time fraud detection platform with rule-based and ML scoring.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api")
# WebSocket is mounted at the root so the URL is `/ws` regardless of the API
# prefix.  This keeps reverse-proxy configs simple.
app.include_router(websocket_routes.router, tags=["websocket"])


@app.get("/", tags=["meta"])
def root():
    return {
        "name": settings.APP_NAME,
        "version": "1.0.0",
        "status": "ok",
        "docs": "/docs",
    }


@app.get("/health", tags=["meta"])
def health():
    return {"status": "healthy"}
