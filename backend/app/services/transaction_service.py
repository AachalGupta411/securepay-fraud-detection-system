"""Application service that orchestrates transaction creation, scoring, and alerts."""

from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from sqlalchemy.orm import Session

from app.models.alert import Alert, AlertSeverity, AlertStatus
from app.models.transaction import Transaction, TransactionStatus
from app.models.user import User
from app.services.fraud_engine import FRAUD_SCORE, evaluate_transaction


def _build_alert(transaction: Transaction) -> Optional[Alert]:
    """Create an alert if the transaction warrants one.

    Severity tiers (matches the Alert Center filter chips):
      CRITICAL - blocked fraud
      HIGH     - risk score >= 70
      MEDIUM   - SUSPICIOUS but lower risk
      LOW      - elevated-but-safe (>= 30)
    """
    if transaction.status == TransactionStatus.FRAUD:
        severity = AlertSeverity.CRITICAL
        message = (
            f"FRAUD blocked: ₹{transaction.amount:,.2f} from {transaction.country} "
            f"({transaction.device}) - {transaction.reasons}"
        )
    elif transaction.risk_score >= 70:
        severity = AlertSeverity.HIGH
        message = (
            f"High risk transaction: ₹{transaction.amount:,.2f} - "
            f"score {transaction.risk_score:.1f}"
        )
    elif transaction.status == TransactionStatus.SUSPICIOUS:
        severity = AlertSeverity.MEDIUM
        message = (
            f"Suspicious transaction flagged: ₹{transaction.amount:,.2f} from "
            f"{transaction.country}"
        )
    elif transaction.risk_score >= 30:
        severity = AlertSeverity.LOW
        message = (
            f"Elevated-but-safe activity: ₹{transaction.amount:,.2f} - "
            f"score {transaction.risk_score:.1f}"
        )
    else:
        return None

    return Alert(
        transaction=transaction,
        message=message,
        severity=severity,
        status=AlertStatus.PENDING,
        timestamp=transaction.timestamp,
    )


def create_transaction(
    db: Session,
    user: User,
    *,
    amount: float,
    country: str,
    device: str,
    currency: str = "INR",
    ip_address: str = "0.0.0.0",
    merchant: str = "Generic Merchant",
    timestamp: datetime | None = None,
) -> tuple[Transaction, Optional[Alert]]:
    """Score and persist a new transaction, returning it with any alert produced."""

    timestamp = timestamp or datetime.utcnow()
    decision = evaluate_transaction(
        db,
        user,
        amount=amount,
        country=country,
        device=device,
        now=timestamp,
    )

    txn = Transaction(
        user_id=user.id,
        amount=amount,
        currency=currency,
        country=country,
        device=device,
        ip_address=ip_address,
        merchant=merchant,
        status=decision.status,
        risk_score=decision.risk_score,
        fraud_probability=decision.fraud_probability,
        reasons=decision.reasons_str,
        timestamp=timestamp,
    )

    db.add(txn)
    db.flush()  # populate txn.id for the alert FK

    alert = _build_alert(txn)
    if alert is not None:
        db.add(alert)

    # Update the user's rolling risk score (simple EWMA)
    user.risk_score = round(user.risk_score * 0.85 + decision.risk_score * 0.15, 2)
    if decision.status == TransactionStatus.FRAUD:
        user.risk_score = min(100.0, user.risk_score + 5)

    db.commit()
    db.refresh(txn)
    return txn, alert


def list_recent_transactions(db: Session, limit: int = 25) -> List[Transaction]:
    return (
        db.query(Transaction)
        .order_by(Transaction.timestamp.desc())
        .limit(limit)
        .all()
    )
