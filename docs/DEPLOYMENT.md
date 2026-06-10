# SecurePay - Deployment Guide

This guide walks through running SecurePay locally, packaging it with Docker,
and pushing it to a production-grade host.

---

## 1. Prerequisites

| Tool | Version | Notes |
|---|---|---|
| Python | 3.11+ | 3.14 also tested |
| Node.js | 18+ | LTS recommended |
| Docker Engine | 24+ | for the containerised path |
| Docker Compose | v2 | included with Docker Desktop |
| PostgreSQL | 16 | optional - SQLite works for dev |

---

## 2. Configuration

The backend reads environment variables (a `.env` file is loaded if present).
See `backend/.env.example` for the full list:

```env
DATABASE_URL=postgresql+psycopg2://securepay:securepay@db:5432/securepay
APP_NAME=SecurePay
APP_ENV=production
DEBUG=false
SECRET_KEY=replace-me

CORS_ORIGINS=https://your-domain.com
USE_REDIS=true
REDIS_URL=redis://redis:6379/0

SIMULATE_ON_STARTUP=true
SIMULATE_INTERVAL_SECONDS=3
```

The frontend reads `VITE_API_URL` and `VITE_WS_URL` at build time. Set them in
`frontend/.env` (see `.env.example`) before running `npm run build`.

---

## 3. Local development (no Docker)

```bash
# Backend
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The backend creates SQLite tables, trains the RandomForest, and starts the
live transaction simulator on first boot.

```bash
# Frontend
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Vite proxies `/api` and `/ws` to `http://localhost:8000` (see `vite.config.js`).

---

## 4. Docker Compose (recommended for demos)

```bash
docker compose up --build
```

Services exposed:

| Service | URL |
|---|---|
| Frontend (Nginx) | http://localhost:8080 |
| API (FastAPI)    | http://localhost:8000 |
| Swagger UI       | http://localhost:8000/docs |
| PostgreSQL       | localhost:5432 (securepay/securepay) |
| Redis            | localhost:6379 |

Seed the full dataset:

```bash
docker compose exec backend python -m scripts.seed_data --users 1000 --transactions 10000 --reset
```

Stop and remove volumes:

```bash
docker compose down -v
```

---

## 5. Production deployment

### 5.1 Build images

```bash
docker build -t securepay/api:1.0 backend
docker build -t securepay/web:1.0 frontend
```

Push to your registry (Docker Hub, ECR, GCR, ACR, etc.).

### 5.2 Database

Use a managed PostgreSQL (RDS / Cloud SQL / Azure DB / Supabase) and set
`DATABASE_URL` accordingly. The first boot will auto-create tables, and the
included `app/db/migrate.py` applies additive schema patches on startup.

### 5.3 Runtime

Two minimal containers behind a load balancer:

- **API container** (FastAPI) - run with `uvicorn app.main:app --workers 4` or
  use `gunicorn -k uvicorn.workers.UvicornWorker`. Mount a persistent volume
  for `backend/ml/` so the trained model is reused across restarts.
- **Web container** (Nginx + built React bundle) - serves `/` and proxies
  `/api` + `/ws` to the API container. The provided `frontend/nginx.conf` is
  ready to use.

### 5.4 Recommended environment

| Concern | Recommendation |
|---|---|
| TLS | Terminate at the load balancer (ALB / Cloudflare / Nginx) |
| Logging | Forward `uvicorn` + access logs to CloudWatch / Loki |
| Monitoring | The `/api/health/services` endpoint is suitable for a healthcheck probe |
| Auth | Front the API with your IDP (Auth0, Cognito, Okta) - the project ships without auth for demo simplicity |
| Backups | Daily PostgreSQL snapshots; `backend/ml/` is regenerable |

---

## 6. Common operations

| Task | Command |
|---|---|
| Run seed | `python -m scripts.seed_data --users 1000 --transactions 10000 --reset` |
| Retrain ML | Delete `backend/ml/fraud_model.joblib` and restart the API |
| Simulate fraud burst | `curl -X POST $API/api/scenarios/run -H 'content-type: application/json' -d '{"key":"card_theft"}'` |
| Export CSV | `curl $API/api/transactions/export -o txns.csv` |
| Export PDF report | `curl $API/api/reports/analytics.pdf -o analytics.pdf` |
| Health probe | `curl $API/api/health/services` |

---

## 7. Troubleshooting

- **`pydantic-core` build error on Python 3.14** - upgrade to `pydantic==2.13+`,
  already pinned in `backend/requirements.txt`.
- **WebSocket disconnects every 30s** - this is the keepalive ping; ensure your
  proxy keeps the connection open for at least 60s (Nginx has `proxy_read_timeout 86400`
  in `frontend/nginx.conf`).
- **Empty dashboard** - the seed runs only when the database is empty. Pass
  `--reset` to force a fresh dataset, or hit the `Generate Fraud Scenario`
  button in the topbar to push synthetic traffic.
- **`pyo3` build error on macOS** - install Xcode CLT (`xcode-select --install`).
