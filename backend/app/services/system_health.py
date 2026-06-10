"""Lightweight health probes for the system health monitor widget."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Literal

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.services.ml_model import ml_service
from app.websocket.manager import manager

Status = Literal["online", "degraded", "offline"]


@dataclass
class ServiceStatus:
    name: str
    status: Status
    detail: str
    latency_ms: float = 0.0


def _check_db(db: Session) -> ServiceStatus:
    started = datetime.utcnow()
    try:
        db.execute(text("SELECT 1"))
        elapsed = (datetime.utcnow() - started).total_seconds() * 1000
        status: Status = "online" if elapsed < 200 else "degraded"
        dialect = db.bind.dialect.name if db.bind else "?"
        return ServiceStatus("Database", status, f"{dialect} - {elapsed:.0f} ms", elapsed)
    except Exception as exc:  # noqa: BLE001
        return ServiceStatus("Database", "offline", f"{exc}", 0.0)


def _check_ws() -> ServiceStatus:
    connections = len(manager._connections)  # type: ignore[attr-defined]
    if connections == 0:
        return ServiceStatus(
            "WebSocket",
            "degraded",
            "No clients connected (broadcaster ready)",
        )
    return ServiceStatus("WebSocket", "online", f"{connections} client(s) connected")


def _check_ml() -> ServiceStatus:
    try:
        # Force load - safe and cached
        ml_service.warmup()
        return ServiceStatus("ML Service", "online", "RandomForest model ready")
    except Exception as exc:  # noqa: BLE001
        return ServiceStatus("ML Service", "offline", f"{exc}")


def _check_redis() -> ServiceStatus:
    if not settings.USE_REDIS:
        return ServiceStatus("Redis", "degraded", "Disabled in config (USE_REDIS=false)")
    try:
        import redis  # type: ignore

        client = redis.from_url(settings.REDIS_URL, socket_connect_timeout=1)
        client.ping()
        return ServiceStatus("Redis", "online", "Cache reachable")
    except Exception as exc:  # noqa: BLE001
        return ServiceStatus("Redis", "offline", f"{exc}")


def collect(db: Session) -> dict:
    services = [
        ServiceStatus("API", "online", f"FastAPI {settings.APP_NAME}", 0.0),
        _check_db(db),
        _check_ws(),
        _check_ml(),
        _check_redis(),
    ]
    return {
        "checked_at": datetime.utcnow().isoformat(),
        "overall": _overall(services),
        "services": [s.__dict__ for s in services],
    }


def _overall(services: list[ServiceStatus]) -> Status:
    if any(s.status == "offline" for s in services if s.name != "Redis"):
        return "offline"
    if any(s.status == "degraded" for s in services if s.name != "Redis"):
        return "degraded"
    return "online"
