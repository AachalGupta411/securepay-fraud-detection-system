# SecurePay - API Reference

The API is served at `http://localhost:8000/api`. Interactive OpenAPI docs
(Swagger UI) are available at <http://localhost:8000/docs> and the raw
schema at <http://localhost:8000/openapi.json>.

## Conventions

| Convention | Value |
|---|---|
| Base URL | `http://localhost:8000/api` |
| Content-Type | `application/json` |
| Auth | None (demo project) |
| WebSocket | `ws://localhost:8000/ws` |

All timestamps are ISO-8601 in UTC, amounts are in INR.

---

## Transactions

### `GET /transactions`

Returns a paginated list of transactions with filters.

| Param | Type | Description |
|---|---|---|
| `skip` | int | Offset (default `0`) |
| `limit` | int | Page size (default `50`, max `500`) |
| `status` | enum | `SAFE \| SUSPICIOUS \| FRAUD` |
| `country` | string | Filter by country |
| `device` | string | Filter by device |
| `min_amount` | float | Lower bound |
| `max_amount` | float | Upper bound |
| `search` | string | Free text search on user, merchant, country |
| `user_id` | int | Filter by user |

Response:
```json
{
  "total": 1240,
  "items": [
    {
      "id": 9831,
      "user_id": 412,
      "amount": 51890.5,
      "country": "Russia",
      "device": "api",
      "status": "FRAUD",
      "risk_score": 86.3,
      "fraud_probability": 78.4,
      "reasons": "Amount above ₹50,000; Transaction from Russia ...",
      "timestamp": "2026-06-08T11:30:11Z",
      "user": { "id": 412, "name": "Asha Iyer", "email": "..." }
    }
  ]
}
```

### `GET /transactions/{id}`
Returns a single transaction.

### `POST /transactions`
Creates and scores a transaction.

```json
{
  "user_id": 12,
  "amount": 12500,
  "country": "India",
  "device": "mobile-android",
  "merchant": "Amazon"
}
```

Returns the persisted transaction with `status`, `risk_score`,
`fraud_probability`, and `reasons` populated.

### `POST /transactions/simulate`
Generates synthetic transactions through the fraud engine.

```json
{ "count": 10 }
```

### `GET /transactions/export`
Streams the latest 1,000 transactions (configurable up to 10k) as a CSV.

---

## Alerts

### `GET /alerts`
Returns alerts ordered by recency.

| Param | Type |
|---|---|
| `severity` | `INFO \| WARNING \| CRITICAL` |
| `acknowledged` | bool |
| `skip`, `limit` | pagination |

### `POST /alerts/{id}/ack`
Marks an alert as acknowledged.

### `POST /alerts/{id}/action`
Updates the workflow state for an alert. Body:

```json
{ "action": "APPROVED" }      // APPROVED | REJECTED | ESCALATED | PENDING
```

`APPROVED` and `REJECTED` also set `acknowledged = true`. `ESCALATED` keeps
the alert open for senior analysts.

---

## Analytics

### `GET /analytics/stats`
Returns the top-level KPIs used in the dashboard cards.

### `GET /analytics`
Returns full analytics payload:
* `stats`
* `trends` (last 14 days, by status & volume)
* `trends_30d` (last 30 days)
* `fraud_by_country`
* `fraud_by_device`
* `volume_by_hour`
* `hourly_fraud` (total + fraud per hour of day)
* `risk_distribution` (5 buckets: 0-20, 21-40, 41-60, 61-80, 81-100, each with `count` + `percentage`)
* `top_risky_users`
* `countries` - per-country breakdown (total / fraud / suspicious / safe / blocked_amount / avg_risk)

### `GET /analytics/pipeline`
Returns counters at every stage of the fraud detection pipeline (ingest, rule
engine, feature extraction, ML model, risk scoring, decision engine, alerts).
Used by the dashboard's animated pipeline component.

---

## Insights & Operations

### `GET /transactions/{id}/explain`

Returns the AI explainability payload for the "Why was this flagged?" panel:

```json
{
  "transaction_id": 9831,
  "risk_score": 86.3,
  "fraud_probability": 78.4,
  "decision": "FRAUD",
  "summary": "Flagged because of: High Amount, Foreign Country, Velocity.",
  "breakdown": { "amount": 40, "location": 25, "device": 20, "behaviour": 15 },
  "rules": [
    { "name": "high_amount", "label": "High Amount", "triggered": true, "weight": 30, "detail": "..." },
    { "name": "new_device", "label": "New Device", "triggered": true, "weight": 12, "detail": "..." }
  ]
}
```

### `GET /scenarios`
Lists available demo scenarios.

### `POST /scenarios/run`
Triggers Demo Mode. Body:

```json
{ "key": "card_theft" }   // optional; random if omitted
```

The scenario runs through the full pipeline (rules → ML → alerts) and the
events are broadcast over the WebSocket.

### `GET /health/services`
Per-service health snapshot used by the System Health widget:

```json
{
  "overall": "online",
  "services": [
    { "name": "API",       "status": "online",   "detail": "FastAPI SecurePay" },
    { "name": "Database",  "status": "online",   "detail": "postgresql - 3 ms" },
    { "name": "WebSocket", "status": "online",   "detail": "12 client(s) connected" },
    { "name": "ML Service","status": "online",   "detail": "RandomForest model ready" },
    { "name": "Redis",     "status": "degraded", "detail": "Disabled in config" }
  ]
}
```

### `GET /reports/transactions.pdf`
### `GET /reports/alerts.pdf`
### `GET /reports/analytics.pdf`

Stream A4 PDFs (Helvetica, single-page) ready for inclusion in a project
report. The PDFs are generated without third-party libraries to keep the
runtime footprint small.

---

## Users

### `GET /users`
Lists users (paginated, searchable).

### `GET /users/{id}`
Returns a user profile.

### `GET /users/{id}/transactions`
Returns recent transactions for that user.

### `POST /users`
Creates a user.

---

## WebSocket

`ws://localhost:8000/ws`

Server emits JSON messages with shape:

```json
{
  "event": "transaction",
  "data": {
    "transaction": { /* TransactionRead */ },
    "alert":       { /* AlertRead | null */ }
  }
}
```

Other events:
* `hello` - on connect
* `ping` - keepalive every ~30s
* `pong` - echoed when the client sends a message
