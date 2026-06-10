# SecurePay - Database Schema

PostgreSQL 16 is the production database. SQLite is supported out-of-the-box
for local development - just leave `DATABASE_URL` unset.

## Tables

### `users`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | |
| `name` | VARCHAR(120) | |
| `email` | VARCHAR(160) UNIQUE | indexed |
| `country` | VARCHAR(64) | default `India` |
| `risk_score` | DOUBLE PRECISION | rolling EWMA, 0-100 |
| `known_device` | VARCHAR(64) | last seen "trusted" device |
| `created_at` | TIMESTAMP | |

### `transactions`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | |
| `user_id` | INT FK → users | cascade delete |
| `amount` | DOUBLE PRECISION | INR by default |
| `currency` | VARCHAR(8) | default `INR` |
| `country` | VARCHAR(64) | |
| `device` | VARCHAR(32) | one of `web / mobile-android / ...` |
| `ip_address` | VARCHAR(64) | |
| `merchant` | VARCHAR(120) | |
| `status` | ENUM | `SAFE / SUSPICIOUS / FRAUD` |
| `risk_score` | DOUBLE PRECISION | 0-100 from the engine |
| `fraud_probability` | DOUBLE PRECISION | 0-100 from the ML model |
| `reasons` | VARCHAR(512) | semicolon-joined human readable |
| `timestamp` | TIMESTAMP | indexed DESC |

Indexes: `user_id`, `status`, `timestamp DESC`.

### `alerts`

| Column | Type | Notes |
|---|---|---|
| `id` | SERIAL PK | |
| `transaction_id` | INT FK → transactions | cascade delete |
| `message` | VARCHAR(512) | |
| `severity` | ENUM | `LOW / MEDIUM / HIGH / CRITICAL` (legacy `INFO / WARNING` accepted) |
| `status` | ENUM | `PENDING / APPROVED / REJECTED / ESCALATED` |
| `acknowledged` | BOOLEAN | default `false` |
| `timestamp` | TIMESTAMP | indexed DESC |

## Seed Data

Run `python -m scripts.seed_data --users 1000 --transactions 10000 --reset`
to (re)populate the database with realistic distributions of safe,
suspicious, and fraudulent transactions.
