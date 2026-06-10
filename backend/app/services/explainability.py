"""AI explainability for individual transactions.

For any transaction we compute a breakdown of risk into four buckets:
    - Amount Risk
    - Location Risk
    - Device Risk
    - Behaviour Risk (velocity + user profile + ML residual)

The breakdown is normalised to a 0-100 weight so it can be rendered as
progress bars in the UI. We also return a `rules_triggered` map so the
"Why was this flagged?" panel can show checkmarks.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta
from typing import Dict, List

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.transaction import Transaction
from app.services.fraud_engine import (
    COUNTRY_RISK,
    DEVICE_RISK,
    HIGH_AMOUNT_THRESHOLD,
    VELOCITY_THRESHOLD,
    VELOCITY_WINDOW_SECONDS,
    VERY_HIGH_AMOUNT_THRESHOLD,
    _country_risk,
    _device_risk,
)


@dataclass
class RuleResult:
    name: str
    label: str
    triggered: bool
    weight: float
    detail: str = ""


@dataclass
class Explainability:
    transaction_id: int
    risk_score: float
    fraud_probability: float
    decision: str
    breakdown: Dict[str, float] = field(default_factory=dict)
    rules: List[RuleResult] = field(default_factory=list)
    summary: str = ""


def _velocity(db: Session, user_id: int, ts: datetime) -> int:
    window_start = ts - timedelta(seconds=VELOCITY_WINDOW_SECONDS)
    stmt = select(func.count(Transaction.id)).where(
        Transaction.user_id == user_id,
        Transaction.timestamp >= window_start,
        Transaction.timestamp <= ts,
    )
    return int(db.execute(stmt).scalar_one() or 0)


def _user_known_countries(db: Session, user_id: int) -> set[str]:
    stmt = (
        select(Transaction.country)
        .where(Transaction.user_id == user_id)
        .group_by(Transaction.country)
    )
    return {row[0] for row in db.execute(stmt).all()}


def explain(db: Session, transaction: Transaction) -> Explainability:
    user = transaction.user

    amount = transaction.amount
    country = transaction.country
    device = transaction.device
    user_country = user.country if user else country
    user_known_device = user.known_device if user else device
    user_risk = float(user.risk_score) if user else 0.0

    velocity = _velocity(db, transaction.user_id, transaction.timestamp)
    known_countries = _user_known_countries(db, transaction.user_id)

    # ---- Rule checks -----------------------------------------------------
    rules: List[RuleResult] = []

    high_amount = amount > HIGH_AMOUNT_THRESHOLD
    very_high = amount > VERY_HIGH_AMOUNT_THRESHOLD
    rules.append(
        RuleResult(
            name="high_amount",
            label="High Amount",
            triggered=high_amount,
            weight=45 if very_high else 30 if high_amount else 0,
            detail=f"₹{amount:,.0f} (threshold ₹{HIGH_AMOUNT_THRESHOLD:,.0f})",
        )
    )

    new_device = device != user_known_device
    rules.append(
        RuleResult(
            name="new_device",
            label="New Device",
            triggered=new_device,
            weight=12 if new_device else 0,
            detail=f"{device} (known: {user_known_device})",
        )
    )

    foreign_country = country != user_country
    new_country = foreign_country and country not in known_countries
    rules.append(
        RuleResult(
            name="foreign_country",
            label="Foreign Country / Unusual Location",
            triggered=foreign_country,
            weight=(15 + (10 if new_country else 0)) if foreign_country else 0,
            detail=(
                f"{country} (home: {user_country}{', first time here' if new_country else ''})"
            ),
        )
    )

    rapid = velocity >= VELOCITY_THRESHOLD
    rules.append(
        RuleResult(
            name="velocity",
            label="Rapid Transactions / Velocity",
            triggered=rapid,
            weight=25 if rapid else 0,
            detail=f"{velocity} txns in the last 60s",
        )
    )

    device_risk_score = _device_risk(device)
    bad_device_reputation = device_risk_score >= 15
    rules.append(
        RuleResult(
            name="device_reputation",
            label="Device Reputation",
            triggered=bad_device_reputation,
            weight=device_risk_score * 0.4,
            detail=f"Channel risk score {device_risk_score:.0f}",
        )
    )

    country_risk_score = _country_risk(country)
    rules.append(
        RuleResult(
            name="country_risk",
            label="Country Risk Index",
            triggered=country_risk_score >= 20,
            weight=country_risk_score * 0.6,
            detail=f"Country risk index {country_risk_score:.0f}",
        )
    )

    # ---- Risk breakdown (normalised to 100) ------------------------------
    amount_component = (
        (45 if very_high else 30 if high_amount else 10 if amount > HIGH_AMOUNT_THRESHOLD / 2 else 0)
    )
    location_component = (
        (15 + (10 if new_country else 0) if foreign_country else 0) + country_risk_score * 0.6
    )
    device_component = (12 if new_device else 0) + device_risk_score * 0.4
    behaviour_component = (
        (25 if rapid else 0)
        + user_risk * 0.1
        + (transaction.fraud_probability * 0.3)  # already 0-100 from the model
    )

    total = max(amount_component + location_component + device_component + behaviour_component, 1)
    breakdown = {
        "amount": round(amount_component / total * 100, 1),
        "location": round(location_component / total * 100, 1),
        "device": round(device_component / total * 100, 1),
        "behaviour": round(behaviour_component / total * 100, 1),
    }

    triggered_labels = [r.label for r in rules if r.triggered]
    summary = (
        f"Flagged because of: {', '.join(triggered_labels)}."
        if triggered_labels
        else "No rules triggered - this transaction looks legitimate."
    )

    return Explainability(
        transaction_id=transaction.id,
        risk_score=round(transaction.risk_score, 2),
        fraud_probability=round(transaction.fraud_probability, 2),
        decision=(
            transaction.status.value
            if hasattr(transaction.status, "value")
            else str(transaction.status)
        ),
        breakdown=breakdown,
        rules=rules,
        summary=summary,
    )
