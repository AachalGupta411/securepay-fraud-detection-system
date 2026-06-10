"""Best-effort schema migration for SQLite development databases.

In production we would use Alembic, but for the demo we just additively patch
missing columns to avoid forcing the user to drop the database whenever the
schema evolves. PostgreSQL deployments should use the SQL in `database/schema.sql`.
"""

from __future__ import annotations

import logging

from sqlalchemy import text
from sqlalchemy.engine import Engine

logger = logging.getLogger(__name__)


def _columns(engine: Engine, table: str) -> set[str]:
    dialect = engine.dialect.name
    with engine.connect() as conn:
        if dialect == "sqlite":
            rows = conn.execute(text(f"PRAGMA table_info('{table}')")).fetchall()
            return {row[1] for row in rows}
        if dialect == "postgresql":
            rows = conn.execute(
                text(
                    "SELECT column_name FROM information_schema.columns "
                    "WHERE table_name = :t"
                ),
                {"t": table},
            ).fetchall()
            return {row[0] for row in rows}
    return set()


def run(engine: Engine) -> None:
    """Apply additive schema patches.

    Safe to run on every startup - DDL is idempotent.
    """

    additions = {
        ("alerts", "status"): "VARCHAR(16) NOT NULL DEFAULT 'PENDING'",
    }

    for (table, column), ddl in additions.items():
        try:
            cols = _columns(engine, table)
        except Exception as exc:  # noqa: BLE001
            logger.debug("Could not introspect %s: %s", table, exc)
            continue
        if not cols or column in cols:
            continue
        try:
            with engine.begin() as conn:
                conn.execute(text(f"ALTER TABLE {table} ADD COLUMN {column} {ddl}"))
            logger.info("Added column %s.%s", table, column)
        except Exception as exc:  # noqa: BLE001
            logger.warning("Migration ADD COLUMN %s.%s failed: %s", table, column, exc)
