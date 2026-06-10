"""Users REST endpoints."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc, func, or_
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.user import User
from app.models.transaction import Transaction
from app.schemas.user import UserCreate, UserRead

router = APIRouter()


@router.get("", response_model=List[UserRead])
def list_users(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    search: Optional[str] = None,
):
    query = db.query(User)
    if search:
        like = f"%{search}%"
        query = query.filter(or_(User.name.ilike(like), User.email.ilike(like)))
    return (
        query.order_by(desc(User.risk_score), User.id).offset(skip).limit(limit).all()
    )


@router.get("/{user_id}", response_model=UserRead)
def get_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user


@router.get("/{user_id}/transactions")
def get_user_transactions(
    user_id: int,
    db: Session = Depends(get_db),
    limit: int = Query(50, ge=1, le=500),
):
    user = db.query(User).filter(User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")

    items = (
        db.query(Transaction)
        .filter(Transaction.user_id == user_id)
        .order_by(desc(Transaction.timestamp))
        .limit(limit)
        .all()
    )
    return {
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "country": user.country,
            "risk_score": user.risk_score,
        },
        "count": len(items),
        "items": [
            {
                "id": txn.id,
                "amount": txn.amount,
                "currency": txn.currency,
                "country": txn.country,
                "device": txn.device,
                "merchant": txn.merchant,
                "status": txn.status.value if hasattr(txn.status, "value") else str(txn.status),
                "risk_score": txn.risk_score,
                "fraud_probability": txn.fraud_probability,
                "timestamp": txn.timestamp.isoformat(),
            }
            for txn in items
        ],
    }


@router.post("", response_model=UserRead, status_code=201)
def create_user(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=409, detail="Email already exists")
    user = User(**payload.model_dump())
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@router.get("-stats/summary")
def user_count_summary(db: Session = Depends(get_db)):
    total = db.query(func.count(User.id)).scalar() or 0
    high_risk = db.query(func.count(User.id)).filter(User.risk_score >= 60).scalar() or 0
    return {"total": int(total), "high_risk": int(high_risk)}
