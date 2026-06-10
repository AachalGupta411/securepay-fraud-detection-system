-- SecurePay PostgreSQL schema.
--
-- The application uses SQLAlchemy and creates these tables automatically on
-- startup. This file is a reference / fallback for environments where the ORM
-- bootstrap is not run (for example, when initializing the database manually).

CREATE TYPE transaction_status AS ENUM ('SAFE', 'SUSPICIOUS', 'FRAUD');
CREATE TYPE alert_severity   AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'INFO', 'WARNING');
CREATE TYPE alert_status     AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'ESCALATED');

CREATE TABLE IF NOT EXISTS users (
    id           SERIAL PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    email        VARCHAR(160) UNIQUE NOT NULL,
    country      VARCHAR(64)  NOT NULL DEFAULT 'India',
    risk_score   DOUBLE PRECISION NOT NULL DEFAULT 10.0,
    known_device VARCHAR(64)  NOT NULL DEFAULT 'web',
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE TABLE IF NOT EXISTS transactions (
    id                SERIAL PRIMARY KEY,
    user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    amount            DOUBLE PRECISION NOT NULL,
    currency          VARCHAR(8)  NOT NULL DEFAULT 'INR',
    country           VARCHAR(64) NOT NULL,
    device            VARCHAR(32) NOT NULL,
    ip_address        VARCHAR(64) NOT NULL DEFAULT '0.0.0.0',
    merchant          VARCHAR(120) NOT NULL DEFAULT 'Generic Merchant',
    status            transaction_status NOT NULL DEFAULT 'SAFE',
    risk_score        DOUBLE PRECISION NOT NULL DEFAULT 0,
    fraud_probability DOUBLE PRECISION NOT NULL DEFAULT 0,
    reasons           VARCHAR(512) NOT NULL DEFAULT '',
    timestamp         TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_txn_user      ON transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_txn_status    ON transactions (status);
CREATE INDEX IF NOT EXISTS idx_txn_timestamp ON transactions (timestamp DESC);

CREATE TABLE IF NOT EXISTS alerts (
    id             SERIAL PRIMARY KEY,
    transaction_id INTEGER NOT NULL REFERENCES transactions(id) ON DELETE CASCADE,
    message        VARCHAR(512) NOT NULL,
    severity       alert_severity NOT NULL DEFAULT 'MEDIUM',
    status         alert_status   NOT NULL DEFAULT 'PENDING',
    acknowledged   BOOLEAN      NOT NULL DEFAULT FALSE,
    timestamp      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alert_severity  ON alerts (severity);
CREATE INDEX IF NOT EXISTS idx_alert_timestamp ON alerts (timestamp DESC);
