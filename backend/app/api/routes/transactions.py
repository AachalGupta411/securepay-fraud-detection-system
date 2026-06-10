"""Transactions REST endpoints."""

from __future__ import annotations

import csv
import io
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import desc, func, or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.transaction import Transaction, TransactionStatus
from app.models.user import User
from app.schemas.transaction import (
    SimulateRequest,
    TransactionCreate,
    TransactionListResponse,
    TransactionRead,
)
from app.services.simulator import generate_batch
from app.services.transaction_service import create_transaction
from app.websocket.manager import broadcast_event

router = APIRouter()


@router.get("", response_model=TransactionListResponse)
def list_transactions(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    status: Optional[TransactionStatus] = None,
    country: Optional[str] = None,
    device: Optional[str] = None,
    min_amount: Optional[float] = Query(None, ge=0),
    max_amount: Optional[float] = Query(None, ge=0),
    search: Optional[str] = None,
    user_id: Optional[int] = None,
):
    query = db.query(Transaction)

    if status:
        query = query.filter(Transaction.status == status)
    if country:
        query = query.filter(Transaction.country == country)
    if device:
        query = query.filter(Transaction.device == device)
    if user_id:
        query = query.filter(Transaction.user_id == user_id)
    if min_amount is not None:
        query = query.filter(Transaction.amount >= min_amount)
    if max_amount is not None:
        query = query.filter(Transaction.amount <= max_amount)
    if search:
        like = f"%{search}%"
        query = query.join(User).filter(
            or_(
                User.name.ilike(like),
                User.email.ilike(like),
                Transaction.merchant.ilike(like),
                Transaction.country.ilike(like),
            )
        )

    total = query.with_entities(func.count(Transaction.id)).scalar() or 0
    items = (
        query.order_by(desc(Transaction.timestamp)).offset(skip).limit(limit).all()
    )
    return {"total": int(total), "items": items}


@router.get("/export", response_class=StreamingResponse)
def export_transactions(db: Session = Depends(get_db), limit: int = Query(1000, ge=1, le=10_000)):
    items = (
        db.query(Transaction)
        .order_by(desc(Transaction.timestamp))
        .limit(limit)
        .all()
    )

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow([
        "id", "user_id", "user_name", "user_email",
        "amount", "currency", "country", "device", "merchant",
        "status", "risk_score", "fraud_probability", "reasons", "timestamp",
    ])
    for txn in items:
        writer.writerow([
            txn.id,
            txn.user_id,
            txn.user.name if txn.user else "",
            txn.user.email if txn.user else "",
            txn.amount,
            txn.currency,
            txn.country,
            txn.device,
            txn.merchant,
            txn.status.value if hasattr(txn.status, "value") else txn.status,
            txn.risk_score,
            txn.fraud_probability,
            txn.reasons,
            txn.timestamp.isoformat(),
        ])

    buffer.seek(0)
    filename = f"transactions_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.csv"
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@router.get("/{transaction_id}", response_model=TransactionRead)
def get_transaction(transaction_id: int, db: Session = Depends(get_db)):
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn


@router.post("", response_model=TransactionRead, status_code=201)
async def create_new_transaction(payload: TransactionCreate, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == payload.user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    txn, alert = create_transaction(
        db,
        user,
        amount=payload.amount,
        country=payload.country,
        device=payload.device,
        currency=payload.currency,
        ip_address=payload.ip_address,
        merchant=payload.merchant,
    )

    # Notify any websocket subscribers
    await broadcast_event(
        "transaction",
        {
            "transaction": _serialize_transaction(txn),
            "alert": _serialize_alert(alert) if alert else None,
        },
    )

    return txn


@router.post("/simulate", response_model=list[TransactionRead], status_code=201)
async def simulate_transactions(payload: SimulateRequest, db: Session = Depends(get_db)):
    batch = generate_batch(payload.count)
    # Broadcast each newly created transaction so live UIs update.
    for entry in batch:
        await broadcast_event("transaction", entry)

    # Re-fetch with full ORM relations so the response is consistent.
    ids = [entry["transaction"]["id"] for entry in batch]
    if not ids:
        return []
    return (
        db.query(Transaction)
        .filter(Transaction.id.in_(ids))
        .order_by(desc(Transaction.timestamp))
        .all()
    )


def _serialize_transaction(txn: Transaction) -> dict:
    return {
        "id": txn.id,
        "user_id": txn.user_id,
        "amount": txn.amount,
        "currency": txn.currency,
        "country": txn.country,
        "device": txn.device,
        "merchant": txn.merchant,
        "ip_address": txn.ip_address,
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
