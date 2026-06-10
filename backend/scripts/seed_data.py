"""Seed the database with sample users and transactions.

Usage:
    python -m scripts.seed_data            # uses defaults (1000 users / 10000 txns)
    python -m scripts.seed_data --users 100 --transactions 500 --reset
"""

from __future__ import annotations

import argparse
import logging
import random
from datetime import datetime, timedelta

from faker import Faker
from sqlalchemy.orm import Session

from app.db.session import Base, SessionLocal, engine
from app.models.alert import Alert
from app.models.transaction import Transaction
from app.models.user import User
from app.services.fraud_engine import COUNTRY_RISK, DEVICE_RISK
from app.services.transaction_service import _build_alert  # type: ignore[attr-defined]
from app.services.fraud_engine import evaluate_transaction

logger = logging.getLogger(__name__)
fake = Faker()

COUNTRIES = list(COUNTRY_RISK.keys())
DEVICES = list(DEVICE_RISK.keys())
MERCHANTS = [
    "Amazon", "Flipkart", "Swiggy", "Zomato", "Uber", "Netflix", "Spotify",
    "Apple", "Google Play", "Steam", "Walmart", "Reliance Digital", "Croma",
    "BookMyShow", "MakeMyTrip", "Big Bazaar",
]


def _create_users(db: Session, n: int) -> list[User]:
    users: list[User] = []
    existing_emails = {u.email for u in db.query(User.email).all()}
    while len(users) < n:
        email = fake.unique.email()
        if email in existing_emails:
            continue
        existing_emails.add(email)
        users.append(
            User(
                name=fake.name(),
                email=email,
                country=random.choices(COUNTRIES, weights=[max(1, 50 - COUNTRY_RISK[c]) for c in COUNTRIES])[0],
                known_device=random.choice(["web", "mobile-android", "mobile-ios", "tablet", "pos"]),
                risk_score=round(random.uniform(2, 35), 2),
                created_at=datetime.utcnow() - timedelta(days=random.randint(1, 365)),
            )
        )
    db.add_all(users)
    db.commit()
    for u in users:
        db.refresh(u)
    logger.info("Seeded %d users", len(users))
    return users


def _create_transactions(db: Session, users: list[User], n: int) -> None:
    if not users:
        return

    now = datetime.utcnow()
    batch_size = 250

    for batch_start in range(0, n, batch_size):
        batch_end = min(batch_start + batch_size, n)
        transactions: list[Transaction] = []
        alerts: list[Alert] = []
        for _ in range(batch_start, batch_end):
            user = random.choice(users)
            roll = random.random()
            if roll < 0.7:
                amount = round(random.uniform(50, 5_000), 2)
            elif roll < 0.93:
                amount = round(random.uniform(5_000, 40_000), 2)
            elif roll < 0.985:
                amount = round(random.uniform(40_000, 150_000), 2)
            else:
                amount = round(random.uniform(150_000, 800_000), 2)

            country = user.country if random.random() < 0.78 else random.choice(COUNTRIES)
            device = user.known_device if random.random() < 0.7 else random.choice(DEVICES)
            ts = now - timedelta(
                days=random.randint(0, 14),
                hours=random.randint(0, 23),
                minutes=random.randint(0, 59),
                seconds=random.randint(0, 59),
            )

            decision = evaluate_transaction(
                db,
                user,
                amount=amount,
                country=country,
                device=device,
                now=ts,
            )

            txn = Transaction(
                user_id=user.id,
                amount=amount,
                currency="INR",
                country=country,
                device=device,
                ip_address=fake.ipv4(),
                merchant=random.choice(MERCHANTS),
                status=decision.status,
                risk_score=decision.risk_score,
                fraud_probability=decision.fraud_probability,
                reasons=decision.reasons_str,
                timestamp=ts,
            )
            transactions.append(txn)

        db.add_all(transactions)
        db.flush()

        for txn in transactions:
            alert = _build_alert(txn)
            if alert is not None:
                alerts.append(alert)
        if alerts:
            db.add_all(alerts)
            alerts.clear()

        db.commit()
        logger.info("Seeded transactions %d / %d", batch_end, n)


def seed(db: Session, *, n_users: int = 1000, n_transactions: int = 10_000, reset: bool = False) -> None:
    Base.metadata.create_all(bind=engine)

    if reset:
        logger.warning("Reset requested - dropping all rows")
        db.query(Alert).delete()
        db.query(Transaction).delete()
        db.query(User).delete()
        db.commit()

    users = _create_users(db, n_users)
    _create_transactions(db, users, n_transactions)
    logger.info("Seed complete")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--users", type=int, default=1000)
    parser.add_argument("--transactions", type=int, default=10_000)
    parser.add_argument("--reset", action="store_true", help="Drop existing data first")
    args = parser.parse_args()

    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    db = SessionLocal()
    try:
        seed(db, n_users=args.users, n_transactions=args.transactions, reset=args.reset)
    finally:
        db.close()


if __name__ == "__main__":
    main()
