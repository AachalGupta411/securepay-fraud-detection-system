# SecurePay - System Architecture

## High-Level Architecture

```mermaid
flowchart LR
    subgraph Client["Client (React)"]
        UI[Dashboard / Transactions / Alerts / Analytics / Users / Admin]
        WSClient[(WebSocket Client)]
    end

    subgraph Edge["Edge / Reverse Proxy"]
        Nginx[Nginx]
    end

    subgraph API["FastAPI Service"]
        REST[/REST routes/]
        WS[/WebSocket /ws/]
        Sim[Background Simulator]
        Engine[Fraud Rule Engine]
        ML[RandomForest ML Model]
    end

    subgraph Data["Data Layer"]
        DB[(PostgreSQL)]
        Cache[(Redis - optional)]
        Joblib[(fraud_model.joblib)]
    end

    UI -- HTTP --> Nginx --> REST --> Engine --> ML
    UI -- WS --> Nginx --> WS
    Engine -- read/write --> DB
    Sim -- generate --> Engine
    WS -- broadcast --> WSClient
    ML -- load/save --> Joblib
    REST -- optional cache --> Cache
```

## Component Interaction

```mermaid
sequenceDiagram
    participant U as User Browser
    participant FE as React Frontend
    participant API as FastAPI
    participant Eng as Rule Engine
    participant ML as ML Service
    participant DB as PostgreSQL
    participant WS as WebSocket Manager

    U->>FE: Opens dashboard
    FE->>API: GET /api/analytics/stats
    API->>DB: SELECT aggregates
    DB-->>API: stats
    API-->>FE: 200 OK
    FE->>WS: open /ws

    loop Every 3s (simulator)
        API->>Eng: evaluate_transaction()
        Eng->>ML: predict_probability()
        ML-->>Eng: probability
        Eng->>DB: INSERT transaction + alert
        Eng->>WS: broadcast(transaction)
        WS-->>FE: ws message
        FE->>U: animate live row + toast
    end
```

## Database ER Diagram

```mermaid
erDiagram
    USERS ||--o{ TRANSACTIONS : "owns"
    TRANSACTIONS ||--o{ ALERTS : "generates"

    USERS {
        int       id PK
        string    name
        string    email
        string    country
        float     risk_score
        string    known_device
        datetime  created_at
    }

    TRANSACTIONS {
        int       id PK
        int       user_id FK
        float     amount
        string    currency
        string    country
        string    device
        string    ip_address
        string    merchant
        enum      status "SAFE / SUSPICIOUS / FRAUD"
        float     risk_score
        float     fraud_probability
        string    reasons
        datetime  timestamp
    }

    ALERTS {
        int       id PK
        int       transaction_id FK
        string    message
        enum      severity "LOW / MEDIUM / HIGH / CRITICAL"
        enum      status "PENDING / APPROVED / REJECTED / ESCALATED"
        bool      acknowledged
        datetime  timestamp
    }
```

## Component Diagram

```mermaid
flowchart TB
    subgraph Frontend[React App]
        Dashboard
        AlertCenter[Alert Center]
        Geography
        Analytics
        Architecture[System Architecture]
    end

    subgraph Backend[FastAPI Service]
        REST[/REST routes/]
        WS[/WebSocket /ws/]
        Engine[Rule Engine]
        Features[Feature Store]
        ML[ML Inference]
        Decision[Decision Engine]
        Alerts[Alert Service]
        Health[Health Probes]
        Scenarios[Scenario Generator]
        PDF[PDF Report Builder]
    end

    Frontend -- HTTP --> REST
    Frontend -- WS --> WS
    REST --> Engine --> Features --> ML --> Decision --> Alerts
    REST --> Health
    REST --> Scenarios --> Engine
    REST --> PDF
    Alerts -- broadcast --> WS
```

## Fraud Decision Pipeline

```mermaid
flowchart TD
    A[Incoming Transaction] --> B{Amount > 50k INR?}
    B -- Yes --> S[+30 score]
    B -- No --> C{Velocity > 5/min?}
    S --> C
    C -- Yes --> S2[+25 score]
    C -- No --> D{Different country?}
    S2 --> D
    D -- Yes --> S3[+15 score]
    D -- No --> E{New device?}
    S3 --> E
    E -- Yes --> S4[+12 score]
    E -- No --> F[Country / Device risk lookup]
    S4 --> F
    F --> G[User base risk profile]
    G --> H[ML probability * 30]
    H --> I{Final score?}
    I -- ">= 75" --> Fraud[STATUS: FRAUD - CRITICAL alert]
    I -- "45 - 75" --> Susp[STATUS: SUSPICIOUS - WARNING alert]
    I -- "< 45" --> Safe[STATUS: SAFE]
```
