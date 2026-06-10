"""Scripted fraud scenarios used by the Professor Demo Mode button.

A scenario is a short timeline of 5-7 transactions that hit multiple rules
in sequence so the dashboard demonstrably reacts: large amount, foreign
country, new device, and a velocity burst.
"""

from __future__ import annotations

import random
from datetime import datetime, timedelta
from typing import List

from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.models.user import User
from app.services.transaction_service import create_transaction


SCENARIO_TEMPLATES = {
    "card_theft": {
        "label": "Stolen card spree",
        "steps": [
            {"amount": 75_000, "country": "Russia", "device": "api", "merchant": "DarkPay"},
            {"amount": 142_000, "country": "Russia", "device": "api", "merchant": "QuickWire"},
            {"amount": 220_500, "country": "North Korea", "device": "api", "merchant": "ShadyDrop"},
            {"amount": 18_900, "country": "Romania", "device": "atm", "merchant": "ATM-Cluj"},
            {"amount": 9_000, "country": "Russia", "device": "api", "merchant": "PayLink"},
        ],
    },
    "account_takeover": {
        "label": "Account takeover",
        "steps": [
            {"amount": 4_500, "country": "Nigeria", "device": "unknown", "merchant": "WebStore"},
            {"amount": 12_300, "country": "Nigeria", "device": "unknown", "merchant": "PrepaidTopup"},
            {"amount": 55_000, "country": "Nigeria", "device": "unknown", "merchant": "WireXfer"},
            {"amount": 130_000, "country": "South Africa", "device": "api", "merchant": "CashGate"},
        ],
    },
    "structuring": {
        "label": "Structured high-velocity micropayments",
        "steps": [
            {"amount": 9_900, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet1"},
            {"amount": 9_950, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet2"},
            {"amount": 9_990, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet3"},
            {"amount": 9_999, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet4"},
            {"amount": 9_500, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet5"},
            {"amount": 9_750, "country": "Brazil", "device": "mobile-android", "merchant": "Wallet6"},
        ],
    },
}


def list_scenarios() -> List[dict]:
    return [{"key": key, "label": data["label"]} for key, data in SCENARIO_TEMPLATES.items()]


def _pick_user(db: Session) -> User | None:
    return (
        db.query(User)
        .order_by(desc(User.risk_score))
        .offset(random.randint(0, 5))
        .first()
    )


def run_scenario(scenario_key: str | None = None) -> dict:
    """Run a fraud scenario through the full pipeline and return its events."""

    if scenario_key not in SCENARIO_TEMPLATES:
        scenario_key = random.choice(list(SCENARIO_TEMPLATES.keys()))

    scenario = SCENARIO_TEMPLATES[scenario_key]
    db = SessionLocal()
    events: list[dict] = []

    try:
        user = _pick_user(db)
        if user is None:
            return {"key": scenario_key, "label": scenario["label"], "events": []}

        now = datetime.utcnow()
        for index, step in enumerate(scenario["steps"]):
            # Cluster transactions inside the velocity window so the burst rule fires.
            ts = now + timedelta(seconds=index * 6)
            txn, alert = create_transaction(
                db,
                user,
                amount=step["amount"],
                country=step["country"],
                device=step["device"],
                merchant=step.get("merchant", "Scenario Merchant"),
                ip_address=f"203.0.113.{random.randint(1, 254)}",
                timestamp=ts,
            )
            events.append(
                {
                    "transaction": _serialize_txn(txn),
                    "alert": _serialize_alert(alert) if alert else None,
                }
            )
    finally:
        db.close()

    return {
        "key": scenario_key,
        "label": scenario["label"],
        "user_id": user.id if user else None,
        "events": events,
    }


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
        "status": alert.status.value if hasattr(alert.status, "value") else str(alert.status),
        "acknowledged": alert.acknowledged,
        "timestamp": alert.timestamp.isoformat(),
    }
