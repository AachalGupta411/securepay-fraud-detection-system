"""Pydantic schemas for alerts."""

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel, ConfigDict

from app.models.alert import AlertSeverity, AlertStatus
from app.schemas.transaction import TransactionRead


class AlertRead(BaseModel):
    id: int
    transaction_id: int
    message: str
    severity: AlertSeverity
    status: AlertStatus
    acknowledged: bool
    timestamp: datetime
    transaction: Optional[TransactionRead] = None

    model_config = ConfigDict(from_attributes=True)


class AlertListResponse(BaseModel):
    total: int
    items: List[AlertRead]


class AlertActionRequest(BaseModel):
    action: AlertStatus
