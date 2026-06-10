"""Alert ORM model."""

import enum
from datetime import datetime

from sqlalchemy import Boolean, DateTime, Enum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class AlertSeverity(str, enum.Enum):
    """Severity tiers used by the Alert Center.

    Legacy values (INFO / WARNING) are retained so previously seeded data still
    deserialises correctly. New alerts use the four-tier scale that matches the
    Alert Center UI: LOW / MEDIUM / HIGH / CRITICAL.
    """

    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

    # Legacy aliases kept for backward compatibility with older databases.
    INFO = "INFO"
    WARNING = "WARNING"


class AlertStatus(str, enum.Enum):
    """Triage workflow state for an alert."""

    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"
    ESCALATED = "ESCALATED"


class Alert(Base):
    __tablename__ = "alerts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    transaction_id: Mapped[int] = mapped_column(
        Integer, ForeignKey("transactions.id", ondelete="CASCADE"), index=True, nullable=False
    )
    message: Mapped[str] = mapped_column(String(512), nullable=False)
    severity: Mapped[AlertSeverity] = mapped_column(
        Enum(AlertSeverity, name="alert_severity"),
        default=AlertSeverity.MEDIUM,
        nullable=False,
        index=True,
    )
    status: Mapped[AlertStatus] = mapped_column(
        Enum(AlertStatus, name="alert_status"),
        default=AlertStatus.PENDING,
        nullable=False,
        index=True,
    )
    acknowledged: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    timestamp: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, index=True, nullable=False
    )

    transaction = relationship("Transaction", back_populates="alerts", lazy="joined")
