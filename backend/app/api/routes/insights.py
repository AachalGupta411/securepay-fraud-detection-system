"""Endpoints that power the enhanced features: explainability, demo mode,
system health, and report exports."""

from __future__ import annotations

import io
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.alert import Alert
from app.models.transaction import Transaction
from app.services import scenario
from app.services.explainability import explain
from app.services.system_health import collect as collect_health
from app.websocket.manager import broadcast_event

router = APIRouter()


# --------------------------------------------------------------------------- #
# Explainability                                                              #
# --------------------------------------------------------------------------- #


@router.get("/transactions/{transaction_id}/explain")
def explain_transaction(transaction_id: int, db: Session = Depends(get_db)):
    txn = db.query(Transaction).filter(Transaction.id == transaction_id).first()
    if txn is None:
        raise HTTPException(status_code=404, detail="Transaction not found")

    explanation = explain(db, txn)
    return {
        "transaction_id": explanation.transaction_id,
        "risk_score": explanation.risk_score,
        "fraud_probability": explanation.fraud_probability,
        "decision": explanation.decision,
        "summary": explanation.summary,
        "breakdown": explanation.breakdown,
        "rules": [
            {
                "name": rule.name,
                "label": rule.label,
                "triggered": rule.triggered,
                "weight": round(rule.weight, 2),
                "detail": rule.detail,
            }
            for rule in explanation.rules
        ],
    }


# --------------------------------------------------------------------------- #
# Demo Mode - Generate Fraud Scenario                                         #
# --------------------------------------------------------------------------- #


class ScenarioRequest(BaseModel):
    key: Optional[str] = None


@router.get("/scenarios")
def list_scenarios():
    return scenario.list_scenarios()


@router.post("/scenarios/run", status_code=201)
async def run_scenario(payload: ScenarioRequest):
    result = scenario.run_scenario(payload.key)
    for event in result["events"]:
        await broadcast_event("transaction", event)
    return result


# --------------------------------------------------------------------------- #
# System health                                                               #
# --------------------------------------------------------------------------- #


@router.get("/health/services")
def system_health(db: Session = Depends(get_db)):
    return collect_health(db)


# --------------------------------------------------------------------------- #
# PDF reports                                                                 #
# --------------------------------------------------------------------------- #


def _pdf_escape(text: str) -> str:
    return (
        text.replace("\\", r"\\")
        .replace("(", r"\(")
        .replace(")", r"\)")
    )


def _build_pdf(title: str, lines: List[str]) -> bytes:
    """Generate a minimal single-page PDF without external dependencies.

    The output is plain text laid out with line wrapping. It's intentionally
    lightweight (no third-party PDF library) so the demo runs everywhere.
    """

    def stream_object(num: int, content: bytes) -> bytes:
        return (
            f"{num} 0 obj\n<< /Length {len(content)} >>\nstream\n".encode()
            + content
            + b"\nendstream\nendobj\n"
        )

    page_width, page_height = 595, 842  # A4
    line_height = 14
    top = page_height - 60
    left = 50

    body = io.StringIO()
    body.write("BT\n")
    body.write("/F1 16 Tf\n")
    body.write(f"{left} {top} Td\n")
    body.write(f"({_pdf_escape(title)}) Tj\n")
    body.write("/F1 10 Tf\n")
    timestamp = f"Generated {datetime.utcnow().isoformat()}Z"
    body.write(f"0 -{line_height + 6} Td\n")
    body.write(f"({_pdf_escape(timestamp)}) Tj\n")
    body.write(f"0 -{line_height + 8} Td\n")
    for line in lines:
        chunk = line if len(line) <= 110 else line[:107] + "..."
        body.write(f"({_pdf_escape(chunk)}) Tj\n")
        body.write(f"0 -{line_height} Td\n")
    body.write("ET\n")

    stream_bytes = body.getvalue().encode("latin-1", "replace")

    pdf = bytearray()
    pdf.extend(b"%PDF-1.4\n")
    offsets = [0]

    def add(obj: bytes):
        offsets.append(len(pdf))
        pdf.extend(obj)

    add(b"1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n")
    add(b"2 0 obj\n<< /Type /Pages /Count 1 /Kids [3 0 R] >>\nendobj\n")
    add(
        f"3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {page_width} {page_height}] "
        f"/Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n".encode()
    )
    add(stream_object(4, stream_bytes))
    add(b"5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n")

    xref_offset = len(pdf)
    pdf.extend(f"xref\n0 {len(offsets)}\n".encode())
    pdf.extend(b"0000000000 65535 f \n")
    for offset in offsets[1:]:
        pdf.extend(f"{offset:010d} 00000 n \n".encode())
    pdf.extend(
        f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref_offset}\n%%EOF".encode()
    )
    return bytes(pdf)


@router.get("/reports/transactions.pdf")
def pdf_transactions(db: Session = Depends(get_db), limit: int = Query(40, ge=1, le=200)):
    items = (
        db.query(Transaction)
        .order_by(desc(Transaction.timestamp))
        .limit(limit)
        .all()
    )
    lines = [
        f"{i+1:>3}. #{t.id}  user={t.user.name if t.user else t.user_id:<20} "
        f"INR {t.amount:>11,.0f}  {t.country:<14}  {t.device:<14} "
        f"score={t.risk_score:>5.1f}  {t.status.value if hasattr(t.status,'value') else t.status}"
        for i, t in enumerate(items)
    ]
    pdf = _build_pdf("SecurePay - Transactions Report", lines)
    return StreamingResponse(
        iter([pdf]),
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                f"attachment; filename=transactions_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
            )
        },
    )


@router.get("/reports/alerts.pdf")
def pdf_alerts(db: Session = Depends(get_db), limit: int = Query(40, ge=1, le=200)):
    items = (
        db.query(Alert)
        .order_by(desc(Alert.timestamp))
        .limit(limit)
        .all()
    )
    lines = [
        f"{i+1:>3}. #{a.id}  {a.severity.value if hasattr(a.severity,'value') else a.severity:<8}  "
        f"txn={a.transaction_id:<6}  status={a.status.value if hasattr(a.status,'value') else a.status:<10}  "
        f"{a.message}"
        for i, a in enumerate(items)
    ]
    pdf = _build_pdf("SecurePay - Alerts Report", lines)
    return StreamingResponse(
        iter([pdf]),
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                f"attachment; filename=alerts_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
            )
        },
    )


@router.get("/reports/analytics.pdf")
def pdf_analytics(db: Session = Depends(get_db)):
    from app.api.routes.analytics import _build_stats, _country_stats, _top_risky_users

    s = _build_stats(db)
    countries = _country_stats(db)[:10]
    users = _top_risky_users(db)[:10]

    lines = [
        f"Total transactions    : {s.total_transactions:,}",
        f"Fraudulent            : {s.fraudulent_transactions:,}",
        f"Suspicious            : {s.suspicious_transactions:,}",
        f"Safe                  : {s.safe_transactions:,}",
        f"Fraud rate            : {s.fraud_percentage:.2f}%",
        f"Total volume          : INR {s.total_volume:,.0f}",
        f"Total blocked amount  : INR {s.total_blocked_amount:,.0f}",
        f"Active alerts         : {s.active_alerts:,}",
        f"Average risk score    : {s.avg_risk_score:.2f}",
        "",
        "Top countries by fraud",
        "----------------------",
    ]
    lines.extend(
        f"  {c.country:<18} fraud={c.fraud:<5} blocked=INR {c.blocked_amount:,.0f}  avg_risk={c.avg_risk:.1f}"
        for c in countries
    )
    lines.extend(["", "Top high-risk users", "-------------------"])
    lines.extend(f"  {u.name:<30} risk={u.value:.1f}" for u in users)

    pdf = _build_pdf("SecurePay - Analytics Snapshot", lines)
    return StreamingResponse(
        iter([pdf]),
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                f"attachment; filename=analytics_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
            )
        },
    )
