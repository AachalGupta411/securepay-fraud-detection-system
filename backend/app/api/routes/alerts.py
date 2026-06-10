"""Alerts REST endpoints."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.alert import Alert, AlertSeverity, AlertStatus
from app.schemas.alert import AlertActionRequest, AlertListResponse, AlertRead

router = APIRouter()


@router.get("", response_model=AlertListResponse)
def list_alerts(
    db: Session = Depends(get_db),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=500),
    severity: Optional[List[AlertSeverity]] = Query(None),
    status: Optional[List[AlertStatus]] = Query(None),
    acknowledged: Optional[bool] = None,
):
    query = db.query(Alert)
    if severity:
        query = query.filter(Alert.severity.in_(severity))
    if status:
        query = query.filter(Alert.status.in_(status))
    if acknowledged is not None:
        query = query.filter(Alert.acknowledged == acknowledged)

    total = query.with_entities(func.count(Alert.id)).scalar() or 0
    items = (
        query.order_by(desc(Alert.timestamp)).offset(skip).limit(limit).all()
    )
    return {"total": int(total), "items": items}


@router.post("/{alert_id}/ack", response_model=AlertRead)
def acknowledge_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.acknowledged = True
    db.commit()
    db.refresh(alert)
    return alert


@router.post("/{alert_id}/action", response_model=AlertRead)
def take_action(alert_id: int, payload: AlertActionRequest, db: Session = Depends(get_db)):
    """Approve / reject / escalate an alert from the Alert Center."""
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if alert is None:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.status = payload.action
    # Approving or rejecting closes the alert; escalation keeps it open.
    if payload.action in (AlertStatus.APPROVED, AlertStatus.REJECTED):
        alert.acknowledged = True
    db.commit()
    db.refresh(alert)
    return alert
