"""Background transaction simulator.

Periodically generates synthetic transactions so the dashboard has live data
to display. Designed to coexist with real API-driven transactions.
"""

from __future__ import annotations

import asyncio
import logging
import random
from typing import Optional

from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.user import User
from app.services.fraud_engine import COUNTRY_RISK, DEVICE_RISK
from app.services.transaction_service import create_transaction
from app.websocket.manager import broadcast_event

logger = logging.getLogger(__name__)

MERCHANTS = [
    "Amazon",
    "Flipkart",
    "Swiggy",
    "Zomato",
    "Uber",
    "Netflix",
    "Spotify",
    "Apple",
    "Google Play",
    "Steam",
    "Walmart",
    "Big Bazaar",
    "Reliance Digital",
    "Croma",
    "BookMyShow",
]

COUNTRIES = list(COUNTRY_RISK.keys())
DEVICES = list(DEVICE_RISK.keys())


def _pick_amount() -> float:
    """Generate an amount with occasional very large outliers."""
    bucket = random.random()
    if bucket < 0.65:
        return round(random.uniform(50, 5_000), 2)
    if bucket < 0.9:
        return round(random.uniform(5_000, 40_000), 2)
    if bucket < 0.97:
        return round(random.uniform(40_000, 120_000), 2)
    return round(random.uniform(120_000, 600_000), 2)


def _pick_country(user: User) -> str:
    return user.country if random.random() < 0.78 else random.choice(COUNTRIES)


def _pick_device(user: User) -> str:
    return user.known_device if random.random() < 0.7 else random.choice(DEVICES)


def _generate_one(db: Session) -> Optional[dict]:
    user = db.query(User).order_by(_random_func(db)).first()
    if user is None:
        return None

    amount = _pick_amount()
    country = _pick_country(user)
    device = _pick_device(user)

    txn, alert = create_transaction(
        db,
        user,
        amount=amount,
        country=country,
        device=device,
        merchant=random.choice(MERCHANTS),
        ip_address=f"{random.randint(10,200)}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(0,255)}",
    )

    return {
        "transaction": _serialize_txn(txn),
        "alert": _serialize_alert(alert) if alert else None,
    }


def _random_func(db: Session):
    """Return a database-appropriate RANDOM() function."""
    dialect = db.bind.dialect.name if db.bind else "sqlite"
    if dialect in {"postgresql", "sqlite"}:
        from sqlalchemy import func

        return func.random()
    from sqlalchemy import func

    return func.rand()


def _serialize_txn(txn) -> dict:
    return {
        "id": txn.id,
        "user_id": txn.user_id,
        "amount": txn.amount,
        "currency": txn.currency,
        "country": txn.country,
        "device": txn.device,
        "ip_address": txn.ip_address,
        "merchant": txn.merchant,
        "status": txn.status.value if hasattr(txn.status, "value") else str(txn.status),
        "risk_score": txn.risk_score,
        "fraud_probability": txn.fraud_probability,
        "reasons": txn.reasons,
        "timestamp": txn.timestamp.isoformat(),
        "user": {
            "id": txn.user.id,
            "name": txn.user.name,
            "email": txn.user.email,
            "country": txn.user.country,
            "risk_score": txn.user.risk_score,
        } if txn.user else None,
    }


def _serialize_alert(alert) -> dict:
    return {
        "id": alert.id,
        "transaction_id": alert.transaction_id,
        "message": alert.message,
        "severity": alert.severity.value if hasattr(alert.severity, "value") else str(alert.severity),
        "acknowledged": alert.acknowledged,
        "timestamp": alert.timestamp.isoformat(),
    }


def generate_batch(count: int = 10) -> list[dict]:
    """Generate a batch of transactions synchronously and return their payloads."""
    results: list[dict] = []
    db = SessionLocal()
    try:
        for _ in range(count):
            payload = _generate_one(db)
            if payload is not None:
                results.append(payload)
    finally:
        db.close()
    return results


async def simulator_loop(interval_seconds: float, stop_event: asyncio.Event) -> None:
    """Endless loop generating one transaction per tick until stopped."""
    logger.info("Transaction simulator started (every %.2fs)", interval_seconds)
    while not stop_event.is_set():
        try:
            db = SessionLocal()
            try:
                payload = _generate_one(db)
            finally:
                db.close()
            if payload is not None:
                await broadcast_event("transaction", payload)
        except Exception:  # noqa: BLE001
            logger.exception("Simulator iteration failed")

        try:
            await asyncio.wait_for(stop_event.wait(), timeout=interval_seconds)
        except asyncio.TimeoutError:
            continue

    logger.info("Transaction simulator stopped")
