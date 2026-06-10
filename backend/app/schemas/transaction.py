"""Pydantic schemas for transactions."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict, Field

from app.models.transaction import TransactionStatus
from app.schemas.user import UserSummary


class TransactionBase(BaseModel):
    amount: float = Field(..., gt=0)
    currency: str = Field(default="INR", max_length=8)
    country: str = Field(..., max_length=64)
    device: str = Field(..., max_length=32)
    ip_address: str = Field(default="0.0.0.0", max_length=64)
    merchant: str = Field(default="Generic Merchant", max_length=120)


class TransactionCreate(TransactionBase):
    user_id: int


class TransactionRead(TransactionBase):
    id: int
    user_id: int
    status: TransactionStatus
    risk_score: float
    fraud_probability: float
    reasons: str
    timestamp: datetime
    user: Optional[UserSummary] = None

    model_config = ConfigDict(from_attributes=True)


class TransactionListResponse(BaseModel):
    total: int
    items: List[TransactionRead]


class SimulateRequest(BaseModel):
    count: int = Field(default=10, ge=1, le=500)
