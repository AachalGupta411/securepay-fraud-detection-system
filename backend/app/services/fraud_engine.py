"""Rule based fraud detection engine.

Combines deterministic rules with the ML model probability to produce a
final risk score (0-100), decision (SAFE / SUSPICIOUS / FRAUD), and a list
of human readable reasons explaining the decision.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Iterable, List, Tuple

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models.transaction import Transaction, TransactionStatus
from app.models.user import User
from app.services.ml_model import ml_service


# Country risk lookup (higher = more risky). The list is intentionally short and
# illustrative - a production system would source this from a threat-intel feed.
COUNTRY_RISK = {
    "India": 5,
    "United States": 8,
    "United Kingdom": 7,
    "Germany": 6,
    "France": 6,
    "Singapore": 5,
    "Japan": 4,
    "Brazil": 18,
    "Russia": 35,
    "Nigeria": 40,
    "North Korea": 60,
    "Romania": 30,
    "China": 20,
    "Mexico": 15,
    "South Africa": 18,
    "UAE": 10,
    "Australia": 6,
    "Canada": 6,
}

DEVICE_RISK = {
    "web": 5,
    "mobile-ios": 4,
    "mobile-android": 6,
    "tablet": 7,
    "atm": 8,
    "pos": 5,
    "api": 12,
    "unknown": 25,
}

HIGH_AMOUNT_THRESHOLD = 50_000.0  # INR
VERY_HIGH_AMOUNT_THRESHOLD = 200_000.0
VELOCITY_WINDOW_SECONDS = 60
VELOCITY_THRESHOLD = 5

SUSPICIOUS_SCORE = 45.0
FRAUD_SCORE = 75.0


@dataclass
class FraudDecision:
    risk_score: float
    fraud_probability: float
    status: TransactionStatus
    reasons: List[str]

    @property
    def reasons_str(self) -> str:
        return "; ".join(self.reasons)


def _country_risk(country: str) -> float:
    return float(COUNTRY_RISK.get(country, 25))


def _device_risk(device: str) -> float:
    return float(DEVICE_RISK.get(device, 20))


def _transactions_last_minute(db: Session, user_id: int, now: datetime) -> int:
    window_start = now - timedelta(seconds=VELOCITY_WINDOW_SECONDS)
    stmt = select(func.count(Transaction.id)).where(
        Transaction.user_id == user_id,
        Transaction.timestamp >= window_start,
    )
    return int(db.execute(stmt).scalar_one() or 0)


def _user_known_countries(db: Session, user_id: int) -> Iterable[str]:
    stmt = (
        select(Transaction.country)
        .where(Transaction.user_id == user_id)
        .group_by(Transaction.country)
    )
    return {row[0] for row in db.execute(stmt).all()}


def evaluate_transaction(
    db: Session,
    user: User,
    *,
    amount: float,
    country: str,
    device: str,
    now: datetime | None = None,
) -> FraudDecision:
    """Score a candidate transaction and decide whether it's fraudulent."""

    now = now or datetime.utcnow()

    reasons: List[str] = []
    score = 0.0

    # 1) Amount based rules
    if amount > VERY_HIGH_AMOUNT_THRESHOLD:
        score += 45
        reasons.append(f"Very high amount ({amount:,.0f})")
    elif amount > HIGH_AMOUNT_THRESHOLD:
        score += 30
        reasons.append(f"Amount above ₹{HIGH_AMOUNT_THRESHOLD:,.0f}")
    elif amount > HIGH_AMOUNT_THRESHOLD / 2:
        score += 10

    # 2) Velocity check: >5 transactions in last minute
    velocity = _transactions_last_minute(db, user.id, now)
    if velocity >= VELOCITY_THRESHOLD:
        score += 25
        reasons.append(f"High velocity: {velocity} txns / minute")

    # 3) Country risk - foreign country for the user
    if country and country != user.country:
        score += 15
        reasons.append(f"Transaction from {country} (user country {user.country})")
        known_countries = _user_known_countries(db, user.id)
        if country not in known_countries:
            score += 10
            reasons.append("First time transacting from this country")

    score += _country_risk(country) * 0.6

    # 4) Device based rules
    if device != user.known_device:
        score += 12
        reasons.append(f"New device used: {device}")
    score += _device_risk(device) * 0.4

    # 5) Existing user risk profile contributes a small share
    score += min(user.risk_score, 100) * 0.1

    # 6) ML probability blended in
    ml_features = {
        "amount": amount,
        "country_risk": _country_risk(country),
        "device_risk": _device_risk(device),
        "velocity": velocity,
        "user_risk": user.risk_score,
    }
    fraud_probability = ml_service.predict_probability(ml_features)
    score += fraud_probability * 30  # contributes up to 30 points

    score = max(0.0, min(100.0, round(score, 2)))

    status, decision_reason = _decide(score)
    if decision_reason:
        reasons.append(decision_reason)

    if not reasons:
        reasons.append("All checks passed")

    return FraudDecision(
        risk_score=score,
        fraud_probability=round(fraud_probability * 100, 2),
        status=status,
        reasons=reasons,
    )


def _decide(score: float) -> Tuple[TransactionStatus, str]:
    if score >= FRAUD_SCORE:
        return TransactionStatus.FRAUD, "Risk score above fraud threshold"
    if score >= SUSPICIOUS_SCORE:
        return TransactionStatus.SUSPICIOUS, "Risk score in suspicious range"
    return TransactionStatus.SAFE, ""
