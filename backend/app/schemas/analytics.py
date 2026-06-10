"""Schemas for dashboard analytics responses."""

from typing import List

from pydantic import BaseModel


class StatsResponse(BaseModel):
    total_transactions: int
    fraudulent_transactions: int
    suspicious_transactions: int
    safe_transactions: int
    fraud_percentage: float
    total_blocked_amount: float
    total_volume: float
    active_alerts: int
    avg_risk_score: float


class CountValue(BaseModel):
    name: str
    value: float


class CountryStat(BaseModel):
    country: str
    total: int
    fraud: int
    suspicious: int
    safe: int
    blocked_amount: float
    avg_risk: float


class TrendPoint(BaseModel):
    date: str
    total: int
    fraud: int
    suspicious: int
    safe: int
    volume: float


class RiskBucket(BaseModel):
    bucket: str
    count: int
    percentage: float


class HourlyFraudPoint(BaseModel):
    hour: str
    fraud: int
    total: int


class PipelineStage(BaseModel):
    key: str
    label: str
    count: int
    description: str


class AnalyticsResponse(BaseModel):
    stats: StatsResponse
    trends: List[TrendPoint]
    fraud_by_country: List[CountValue]
    fraud_by_device: List[CountValue]
    volume_by_hour: List[CountValue]
    risk_distribution: List[RiskBucket]
    top_risky_users: List[CountValue]
    hourly_fraud: List[HourlyFraudPoint]
    trends_30d: List[TrendPoint]
    countries: List[CountryStat]
