"""Analytics REST endpoints."""

from __future__ import annotations

from collections import defaultdict
from datetime import datetime, timedelta
from typing import List

from fastapi import APIRouter, Depends
from sqlalchemy import case, desc, func
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.alert import Alert
from app.models.transaction import Transaction, TransactionStatus
from app.models.user import User
from app.schemas.analytics import (
    AnalyticsResponse,
    CountValue,
    CountryStat,
    HourlyFraudPoint,
    PipelineStage,
    RiskBucket,
    StatsResponse,
    TrendPoint,
)

router = APIRouter()


@router.get("/stats", response_model=StatsResponse)
def stats(db: Session = Depends(get_db)) -> StatsResponse:
    return _build_stats(db)


@router.get("", response_model=AnalyticsResponse)
def analytics(db: Session = Depends(get_db)) -> AnalyticsResponse:
    stats_payload = _build_stats(db)

    return AnalyticsResponse(
        stats=stats_payload,
        trends=_trends(db, days=14),
        trends_30d=_trends(db, days=30),
        fraud_by_country=_fraud_by_country(db),
        fraud_by_device=_fraud_by_device(db),
        volume_by_hour=_volume_by_hour(db),
        risk_distribution=_risk_distribution(db),
        top_risky_users=_top_risky_users(db),
        hourly_fraud=_hourly_fraud(db),
        countries=_country_stats(db),
    )


@router.get("/pipeline", response_model=List[PipelineStage])
def pipeline(db: Session = Depends(get_db)) -> List[PipelineStage]:
    """Counter for each stage in the fraud detection pipeline."""

    total = db.query(func.count(Transaction.id)).scalar() or 0
    scored = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.risk_score > 0)
        .scalar()
        or 0
    )
    ml_scored = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.fraud_probability > 0)
        .scalar()
        or 0
    )
    suspicious = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.status == TransactionStatus.SUSPICIOUS)
        .scalar()
        or 0
    )
    fraud = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.status == TransactionStatus.FRAUD)
        .scalar()
        or 0
    )
    alerts = db.query(func.count(Alert.id)).scalar() or 0

    return [
        PipelineStage(
            key="ingest",
            label="Transaction Ingest",
            count=int(total),
            description="Incoming payment events captured for scoring.",
        ),
        PipelineStage(
            key="rule_engine",
            label="Rule Engine",
            count=int(scored),
            description="Deterministic rules (amount, velocity, geography, device) executed.",
        ),
        PipelineStage(
            key="feature_extraction",
            label="Feature Extraction",
            count=int(scored),
            description="Numeric features built for the ML scorer (5 dims).",
        ),
        PipelineStage(
            key="ml_model",
            label="ML Model",
            count=int(ml_scored),
            description="RandomForest classifier returning fraud probability.",
        ),
        PipelineStage(
            key="risk_scoring",
            label="Risk Scoring",
            count=int(scored),
            description="Composite 0-100 risk score blended from rules + ML.",
        ),
        PipelineStage(
            key="decision_engine",
            label="Decision Engine",
            count=int(suspicious + fraud),
            description="Decisions: SAFE / SUSPICIOUS / FRAUD.",
        ),
        PipelineStage(
            key="alerts",
            label="Alert Generation",
            count=int(alerts),
            description="Alerts pushed to the operations queue & WebSocket clients.",
        ),
    ]


def _build_stats(db: Session) -> StatsResponse:
    total = db.query(func.count(Transaction.id)).scalar() or 0
    fraud = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.status == TransactionStatus.FRAUD)
        .scalar()
        or 0
    )
    suspicious = (
        db.query(func.count(Transaction.id))
        .filter(Transaction.status == TransactionStatus.SUSPICIOUS)
        .scalar()
        or 0
    )
    safe = total - fraud - suspicious

    total_blocked = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0))
        .filter(Transaction.status == TransactionStatus.FRAUD)
        .scalar()
        or 0.0
    )
    total_volume = (
        db.query(func.coalesce(func.sum(Transaction.amount), 0.0)).scalar() or 0.0
    )
    active_alerts = (
        db.query(func.count(Alert.id)).filter(Alert.acknowledged.is_(False)).scalar()
        or 0
    )
    avg_risk = (
        db.query(func.coalesce(func.avg(Transaction.risk_score), 0.0)).scalar() or 0.0
    )

    fraud_pct = (fraud / total * 100) if total else 0.0
    return StatsResponse(
        total_transactions=int(total),
        fraudulent_transactions=int(fraud),
        suspicious_transactions=int(suspicious),
        safe_transactions=int(safe),
        fraud_percentage=round(fraud_pct, 2),
        total_blocked_amount=round(float(total_blocked), 2),
        total_volume=round(float(total_volume), 2),
        active_alerts=int(active_alerts),
        avg_risk_score=round(float(avg_risk), 2),
    )


def _trends(db: Session, days: int = 14) -> List[TrendPoint]:
    since = datetime.utcnow() - timedelta(days=days)
    rows = (
        db.query(
            func.date(Transaction.timestamp).label("d"),
            Transaction.status,
            func.count(Transaction.id),
            func.coalesce(func.sum(Transaction.amount), 0.0),
        )
        .filter(Transaction.timestamp >= since)
        .group_by("d", Transaction.status)
        .all()
    )

    buckets: dict[str, dict] = defaultdict(
        lambda: {"total": 0, "fraud": 0, "suspicious": 0, "safe": 0, "volume": 0.0}
    )
    for date_str, status, count, volume in rows:
        key = str(date_str)
        bucket = buckets[key]
        bucket["total"] += int(count)
        bucket["volume"] += float(volume)
        status_value = status.value if hasattr(status, "value") else str(status)
        if status_value == TransactionStatus.FRAUD.value:
            bucket["fraud"] += int(count)
        elif status_value == TransactionStatus.SUSPICIOUS.value:
            bucket["suspicious"] += int(count)
        else:
            bucket["safe"] += int(count)

    items: List[TrendPoint] = []
    for i in range(days, -1, -1):
        d = (datetime.utcnow().date() - timedelta(days=i)).isoformat()
        bucket = buckets.get(d, {"total": 0, "fraud": 0, "suspicious": 0, "safe": 0, "volume": 0.0})
        items.append(
            TrendPoint(
                date=d,
                total=bucket["total"],
                fraud=bucket["fraud"],
                suspicious=bucket["suspicious"],
                safe=bucket["safe"],
                volume=round(bucket["volume"], 2),
            )
        )
    return items


def _fraud_by_country(db: Session) -> List[CountValue]:
    rows = (
        db.query(
            Transaction.country,
            func.sum(
                case((Transaction.status == TransactionStatus.FRAUD, 1), else_=0)
            ).label("fraud_count"),
        )
        .group_by(Transaction.country)
        .order_by(desc("fraud_count"))
        .limit(10)
        .all()
    )
    return [CountValue(name=row[0], value=float(row[1] or 0)) for row in rows]


def _fraud_by_device(db: Session) -> List[CountValue]:
    rows = (
        db.query(
            Transaction.device,
            func.sum(
                case((Transaction.status == TransactionStatus.FRAUD, 1), else_=0)
            ).label("fraud_count"),
        )
        .group_by(Transaction.device)
        .order_by(desc("fraud_count"))
        .all()
    )
    return [CountValue(name=row[0], value=float(row[1] or 0)) for row in rows]


def _volume_by_hour(db: Session) -> List[CountValue]:
    since = datetime.utcnow() - timedelta(hours=24)
    rows = (
        db.query(Transaction.timestamp, Transaction.amount)
        .filter(Transaction.timestamp >= since)
        .all()
    )

    buckets: dict[int, float] = defaultdict(float)
    for ts, amount in rows:
        buckets[ts.hour] += float(amount or 0)
    return [
        CountValue(name=f"{h:02d}:00", value=round(buckets.get(h, 0.0), 2))
        for h in range(24)
    ]


def _hourly_fraud(db: Session) -> List[HourlyFraudPoint]:
    since = datetime.utcnow() - timedelta(hours=24)
    rows = (
        db.query(Transaction.timestamp, Transaction.status)
        .filter(Transaction.timestamp >= since)
        .all()
    )

    fraud_buckets: dict[int, int] = defaultdict(int)
    total_buckets: dict[int, int] = defaultdict(int)
    for ts, status in rows:
        hour = ts.hour
        total_buckets[hour] += 1
        status_value = status.value if hasattr(status, "value") else str(status)
        if status_value == TransactionStatus.FRAUD.value:
            fraud_buckets[hour] += 1

    return [
        HourlyFraudPoint(
            hour=f"{h:02d}:00",
            fraud=fraud_buckets.get(h, 0),
            total=total_buckets.get(h, 0),
        )
        for h in range(24)
    ]


def _risk_distribution(db: Session) -> List[RiskBucket]:
    """Five-bucket risk score histogram with counts and percentages."""
    rows = db.query(Transaction.risk_score).all()
    bucket_defs = [
        ("0-20", 0, 20),
        ("21-40", 20, 40),
        ("41-60", 40, 60),
        ("61-80", 60, 80),
        ("81-100", 80, 100.0001),
    ]
    counts = {label: 0 for label, _, _ in bucket_defs}
    total = 0
    for (score,) in rows:
        total += 1
        s = float(score or 0)
        for label, lo, hi in bucket_defs:
            if lo <= s < hi:
                counts[label] += 1
                break

    return [
        RiskBucket(
            bucket=label,
            count=counts[label],
            percentage=round(counts[label] / total * 100, 2) if total else 0.0,
        )
        for label, _, _ in bucket_defs
    ]


def _top_risky_users(db: Session) -> List[CountValue]:
    rows = (
        db.query(User.name, User.risk_score)
        .order_by(desc(User.risk_score))
        .limit(10)
        .all()
    )
    return [CountValue(name=row[0], value=round(float(row[1] or 0), 2)) for row in rows]


def _country_stats(db: Session) -> List[CountryStat]:
    rows = (
        db.query(
            Transaction.country,
            func.count(Transaction.id),
            func.sum(case((Transaction.status == TransactionStatus.FRAUD, 1), else_=0)),
            func.sum(
                case((Transaction.status == TransactionStatus.SUSPICIOUS, 1), else_=0)
            ),
            func.coalesce(
                func.sum(
                    case((Transaction.status == TransactionStatus.FRAUD, Transaction.amount), else_=0)
                ),
                0.0,
            ),
            func.coalesce(func.avg(Transaction.risk_score), 0.0),
        )
        .group_by(Transaction.country)
        .all()
    )
    result: List[CountryStat] = []
    for country, total, fraud, suspicious, blocked, avg_risk in rows:
        total_i = int(total or 0)
        fraud_i = int(fraud or 0)
        suspicious_i = int(suspicious or 0)
        result.append(
            CountryStat(
                country=country,
                total=total_i,
                fraud=fraud_i,
                suspicious=suspicious_i,
                safe=total_i - fraud_i - suspicious_i,
                blocked_amount=round(float(blocked or 0), 2),
                avg_risk=round(float(avg_risk or 0), 2),
            )
        )
    result.sort(key=lambda x: x.fraud, reverse=True)
    return result
