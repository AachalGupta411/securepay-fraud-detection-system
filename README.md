# SecurePay - Real-Time Fraud Detection Platform

<p align="center">
  <img src="frontend/public/logo.svg" alt="SecurePay" width="84" />
</p>

> An end-to-end, production-quality fraud detection system inspired by PayPal /
> Visa fraud monitoring. Built with **FastAPI**, **PostgreSQL**, **scikit-learn**,
> **React + Tailwind**, **Recharts**, and **Framer Motion**, with **WebSocket**
> push updates for a true real-time experience.

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Tech Stack](#tech-stack)
5. [Project Structure](#project-structure)
6. [Setup Instructions](#setup-instructions)
   - [Quick start with Docker](#quick-start-with-docker)
   - [Local development without Docker](#local-development-without-docker)
7. [Database Schema](#database-schema)
8. [API Documentation](#api-documentation)
9. [Fraud Detection Engine](#fraud-detection-engine)
10. [Machine Learning Module](#machine-learning-module)
11. [Sample Data & Seeding](#sample-data--seeding)
12. [Screenshots](#screenshots)
13. [Future Enhancements](#future-enhancements)

---

## Project Overview

SecurePay watches every transaction flowing through your payment platform and,
within milliseconds, decides whether it's **SAFE**, **SUSPICIOUS**, or
**FRAUD**. It combines deterministic rule-based checks with a lightweight
**RandomForest** machine learning model trained on synthetic data.

The platform ships with:

- A real-time **fraud operations dashboard** with live activity feed
- A queryable **transactions explorer** with CSV export
- An **alerts inbox** with severity-based triage
- An **analytics suite** with trends, fraud heatmap, country/device breakdowns
- A **user management** page with per-user risk profiles
- An **admin panel** to trigger simulations and create demo data
- A **WebSocket** stream so every new transaction animates into the UI without polling

## Features

| Area | Highlights |
|---|---|
| **Dashboard** | Animated stat cards, live activity feed, fraud detection pipeline visualizer, system health monitor, trend chart, top risky users, dark/light theme toggle |
| **Fraud Detection Pipeline** | Live counters across 7 stages (Ingest → Rule Engine → Feature Extraction → ML → Risk Scoring → Decision Engine → Alerts) with glassmorphism + animated arrows |
| **Transaction monitoring** | Server-side filtering (status / country / device / amount) + full-text search; click any row to open the **Transaction Details Modal** |
| **Transaction Details Modal** | Full audit view: rules triggered, ML probability, decision badge, AI Explainability panel with risk breakdown progress bars |
| **AI Explainability** | "Why was this flagged?" – per-transaction breakdown across Amount / Location / Device / Behaviour risk |
| **Rule-based engine** | Amount thresholds, velocity (>5 / minute), country mismatch, new-device detection |
| **Risk scoring** | 0-100 composite score, weighted from rules + ML probability |
| **ML module** | scikit-learn `RandomForestClassifier` trained on 20k synthetic samples, persisted to disk |
| **Decisions** | `SAFE` / `SUSPICIOUS` / `FRAUD` with human-readable reasons |
| **Alert Center** | Severity tiers (Critical / High / Medium / Low), status filter (Pending / Approved / Rejected / Escalated), Approve / Reject / Escalate actions, real-time WebSocket updates |
| **Global Fraud Heatmap** | Interactive world map (react-simple-maps) showing fraud attempts, blocked amounts, and average risk by country |
| **Risk Score Distribution** | 5 buckets (0-20 / 21-40 / 41-60 / 61-80 / 81-100) with count + percentage; switchable bar / donut chart |
| **Advanced Analytics** | 14-day and 30-day trends, hourly fraud activity, fraud vs legit pie, fraud-by-country, fraud-by-device, hourly volume, top high-risk users |
| **Real-time** | WebSocket broadcasts every transaction & alert; React UI updates with Framer Motion |
| **Export Reports** | CSV (transactions) + single-click PDF reports for transactions, alerts, and analytics |
| **System Health** | Live status monitor for API / Database / WebSocket / ML Service / Redis with green/yellow/red indicators |
| **System Architecture page** | Interactive animated SVG diagram of the end-to-end flow |
| **Professor Demo Mode** | "Generate Fraud Scenario" button runs scripted fraud spree (Card theft / Account takeover / Structuring) — fires rules, generates alerts, updates charts, broadcasts via WS |
| **Theming** | Pure Tailwind, dark mode, gradient cards, glassmorphism |
| **DevX** | Single `docker compose up` brings the whole stack online |

## Architecture

```mermaid
flowchart LR
    Browser["React UI<br/>(Vite + Tailwind + Framer Motion)"]
    Browser -- REST --> API
    Browser -- WebSocket --> WS
    subgraph FastAPI
      API[REST routes]
      WS[/ws WebSocket/]
      Sim[Background simulator]
      Engine[Rule engine]
      ML[scikit-learn ML]
    end
    API --> Engine --> ML
    Engine --> DB[(PostgreSQL)]
    Sim --> Engine
    WS -- broadcast --> Browser
    Engine -- alerts --> DB
```

See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full diagrams
(component interactions, ER diagram, fraud decision pipeline).

## Tech Stack

**Frontend**
- React 18 + Vite
- Tailwind CSS 3
- Recharts (analytics)
- Framer Motion (animations)
- React Router v6
- Axios + react-hot-toast
- Lucide icons

**Backend**
- Python 3.12 + FastAPI
- SQLAlchemy 2 (PostgreSQL / SQLite)
- Pydantic v2
- scikit-learn (`RandomForestClassifier`)
- joblib (model persistence)
- websockets + asyncio
- Faker (seed data)

**Infrastructure**
- PostgreSQL 16
- Redis 7 (optional, scaffolded for caching)
- Docker + docker-compose
- Nginx reverse-proxy (production frontend image)

## Project Structure

```
securepay/
├── frontend/                  React + Vite + Tailwind app
│   ├── src/
│   │   ├── components/        ui, layout, charts, dashboard, transactions
│   │   ├── pages/             Dashboard, Transactions, Alerts, Analytics, Users, Admin
│   │   ├── context/           ThemeContext, LiveDataContext (WebSocket + polling)
│   │   ├── services/          axios + WebSocket clients
│   │   ├── utils/             formatters
│   │   └── styles/            Tailwind layer + custom components
│   ├── Dockerfile / nginx.conf
│   └── package.json
├── backend/                   FastAPI service
│   ├── app/
│   │   ├── api/routes/        transactions / alerts / analytics / users / websocket
│   │   ├── core/              settings
│   │   ├── db/                SQLAlchemy session
│   │   ├── models/            ORM models (User, Transaction, Alert)
│   │   ├── schemas/           Pydantic schemas
│   │   ├── services/          fraud_engine, ml_model, transaction_service, simulator
│   │   ├── websocket/         connection manager
│   │   └── main.py            FastAPI app + lifespan
│   ├── scripts/seed_data.py   1000 users + 10000 transactions
│   ├── ml/                    persisted RandomForest model (auto-generated)
│   ├── Dockerfile / requirements.txt
│   └── .env.example
├── database/schema.sql        Reference PostgreSQL DDL
├── docs/
│   ├── ARCHITECTURE.md        Mermaid diagrams
│   ├── API.md                 REST + WebSocket reference
│   └── DATABASE.md            Schema reference
├── screenshots/               (drop UI screenshots here)
├── docker-compose.yml         Postgres + Redis + Backend + Frontend
└── README.md
```

## Setup Instructions

### Quick start with Docker

```bash
git clone <your-fork-url> securepay
cd securepay
docker compose up --build
```

- Frontend: <http://localhost:8080>
- Backend (Swagger): <http://localhost:8000/docs>
- PostgreSQL: `localhost:5432` (user `securepay`, password `securepay`)

The first request will trigger ML model training (a few seconds), and a small
seed dataset is created automatically if the database is empty.

To load the full **1,000 users + 10,000 transactions** dataset, run:

```bash
docker compose exec backend python -m scripts.seed_data --users 1000 --transactions 10000 --reset
```

### Local development without Docker

**Backend** (Python 3.11+):

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # optional - SQLite is the default
uvicorn app.main:app --reload
```

The first run trains the RandomForest and persists it to
`backend/ml/fraud_model.joblib`. With no database configured, SQLite is used
at `backend/securepay.db`.

**Frontend** (Node 18+):

```bash
cd frontend
npm install
cp .env.example .env   # optional
npm run dev
```

Open <http://localhost:5173>. The Vite dev server proxies `/api` and `/ws`
to `http://localhost:8000`.

## Database Schema

Full details in [`docs/DATABASE.md`](docs/DATABASE.md). The ORM creates tables
automatically, but `database/schema.sql` is also available for manual setups.

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : "owns"
    TRANSACTIONS ||--o{ ALERTS : "generates"

    USERS {
        int id PK
        string name
        string email
        string country
        float risk_score
        string known_device
    }
    TRANSACTIONS {
        int id PK
        int user_id FK
        float amount
        string country
        string device
        enum status
        float risk_score
        float fraud_probability
        string reasons
        datetime timestamp
    }
    ALERTS {
        int id PK
        int transaction_id FK
        string message
        enum severity
        bool acknowledged
        datetime timestamp
    }
```

## API Documentation

A friendly REST + WebSocket reference is in [`docs/API.md`](docs/API.md).
Highlights:

| Method | Path | Purpose |
|---|---|---|
| GET    | `/api/transactions` | List + filter + paginate |
| GET    | `/api/transactions/export` | Stream a CSV |
| POST   | `/api/transactions` | Score & persist a transaction |
| POST   | `/api/transactions/simulate` | Generate synthetic batch |
| GET    | `/api/alerts` | List alerts |
| POST   | `/api/alerts/{id}/ack` | Acknowledge an alert |
| GET    | `/api/analytics` | Dashboard analytics payload |
| GET    | `/api/users` | List users |
| GET    | `/api/users/{id}/transactions` | User history |
| WS     | `/ws` | Real-time event stream |
| GET    | `/api/analytics/pipeline` | Live counters per pipeline stage |
| GET    | `/api/health/services` | API / DB / WS / ML / Redis status |
| GET    | `/api/transactions/{id}/explain` | Rules + risk breakdown for the Explainability panel |
| POST   | `/api/scenarios/run` | Run a Demo Mode fraud scenario |
| POST   | `/api/alerts/{id}/action` | Approve / Reject / Escalate |
| GET    | `/api/reports/{transactions\|alerts\|analytics}.pdf` | PDF report exports |

Auto-generated OpenAPI docs are always available at **`/docs`**.

## Fraud Detection Engine

The deterministic rules live in
[`backend/app/services/fraud_engine.py`](backend/app/services/fraud_engine.py):

| Rule | Score impact |
|---|---|
| Amount > ₹50,000 | +30 |
| Amount > ₹2,00,000 | +45 |
| Velocity > 5 txns / minute | +25 |
| Country differs from user's home | +15 (+10 if new country) |
| Device differs from user's known device | +12 |
| Country risk lookup | +0.6 × per-country score |
| Device risk lookup | +0.4 × per-device score |
| Existing user risk profile | +0.1 × user score |
| ML fraud probability | +30 × probability |

The final score is clamped to `[0, 100]` and mapped to a status:
- `< 45` → `SAFE`
- `45 - 75` → `SUSPICIOUS`
- `>= 75` → `FRAUD`

Risk score > 70 or status `FRAUD` automatically generates an alert.

## Machine Learning Module

[`backend/app/services/ml_model.py`](backend/app/services/ml_model.py) contains
a small `RandomForestClassifier`:

- Trained on **20,000** synthetic samples (78% safe, 22% fraudulent)
- Features: `amount, country_risk, device_risk, velocity, user_risk`
- Standardized with `StandardScaler`
- Persisted to disk via `joblib` (`backend/ml/fraud_model.joblib`)
- Lazy-loaded on first prediction so the API starts fast

Delete the `.joblib` files to retrain automatically on next startup.

## Sample Data & Seeding

```bash
python -m scripts.seed_data --users 1000 --transactions 10000 --reset
```

- Creates ~1,000 users with realistic country distributions
- Generates 10,000 transactions spread over the last 14 days
- Mixes safe / suspicious / fraudulent patterns
- Auto-creates alerts for fraud and risk > 70

The FastAPI background simulator continues adding ~20 transactions/minute
afterwards, so the dashboard always has fresh data to show during demos.

## Screenshots

Add UI screenshots under `screenshots/`:

| | |
|---|---|
| `screenshots/dashboard.png` | Animated fraud ops dashboard |
| `screenshots/transactions.png` | Filterable transactions table |
| `screenshots/alerts.png` | Alerts triage queue |
| `screenshots/analytics.png` | Recharts analytics with fraud heatmap |
| `screenshots/users.png` | User directory + drill-down |
| `screenshots/dark-mode.png` | Dark theme variant |

(Take screenshots once you've run the stack locally - the folder is created
for you.)

## Future Enhancements

- [ ] User authentication & RBAC (admin / analyst / auditor)
- [ ] Replace synthetic ML training data with a real labelled corpus
- [ ] Add anomaly detection (Isolation Forest / Autoencoder)
- [ ] Geo-heatmap with country-level choropleth (D3 + topojson)
- [ ] Slack / Email webhook destinations for alerts
- [ ] Per-merchant risk scoring & merchant management
- [ ] Audit log of every analyst action
- [ ] Multi-currency support with FX normalization
- [ ] Kafka / Redpanda for event streaming at scale
- [ ] Distributed tracing with OpenTelemetry

---

Made with care for the SecurePay fraud team.
