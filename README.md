# SecurePay Fraud Detection System

## Project Overview

SecurePay is a real-time fraud detection platform designed to identify suspicious financial transactions using rule-based analysis and machine learning techniques. The system monitors transactions, calculates risk scores, generates alerts, and provides a centralized dashboard for fraud analysts.

The project demonstrates concepts from System Design, Distributed Systems, Database Design, Cloud Computing, and Machine Learning.

---

## Features

### Real-Time Fraud Detection

* Transaction monitoring
* Risk score calculation
* Fraud classification

### Rule-Based Detection

* High transaction amount detection
* New device detection
* Foreign country access detection
* Rapid transaction detection

### Machine Learning Analysis

* Random Forest based fraud prediction
* Fraud probability scoring
* Risk assessment

### Dashboard & Analytics

* Fraud Operations Dashboard
* Fraud Trend Analysis
* Risk Distribution
* Live Activity Feed
* Fraud Geography Analysis

### Alert Management

* Alert Center
* Fraud Investigation Workflow
* Real-time Notifications

---

## System Architecture

```text
User
  |
  v
React Frontend
  |
  v
FastAPI Backend
  |
  +-------------------+
  |                   |
  v                   v
Rule Engine      ML Model
  |                   |
  +---------+---------+
            |
            v
     Fraud Decision
            |
            v
      Alert Service
            |
            v
       PostgreSQL
```

---

## Technology Stack

### Frontend

* React.js
* Tailwind CSS
* Framer Motion
* Recharts

### Backend

* FastAPI
* Python

### Database

* PostgreSQL

### Machine Learning

* Scikit-Learn
* Random Forest Classifier

### Tools

* Git
* GitHub
* Docker

---

## Database Design

### Users Table

| Column     | Type    |
| ---------- | ------- |
| id         | Integer |
| name       | String  |
| email      | String  |
| risk_score | Float   |

### Transactions Table

| Column     | Type     |
| ---------- | -------- |
| id         | Integer  |
| user_id    | Integer  |
| amount     | Float    |
| country    | String   |
| device     | String   |
| risk_score | Float    |
| status     | String   |
| timestamp  | DateTime |

### Alerts Table

| Column         | Type     |
| -------------- | -------- |
| id             | Integer  |
| transaction_id | Integer  |
| message        | String   |
| severity       | String   |
| timestamp      | DateTime |

---

## Installation

### Clone Repository

```bash
git clone https://github.com/AachalGupta411/securepay-fraud-detection-system.git
cd securepay-fraud-detection-system
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend

python -m venv venv

source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --reload
```

---

## API Endpoints

### Transactions

```http
GET /transactions
POST /transactions
```

### Alerts

```http
GET /alerts
```

### Analytics

```http
GET /analytics
```

### Simulation

```http
POST /simulate
```

---

## Screenshots

### Landing Page

(Add Screenshot Here)

### Dashboard

(Add Screenshot Here)

### Analytics

(Add Screenshot Here)

### Fraud Geography

(Add Screenshot Here)

### Alert Center

(Add Screenshot Here)

### Architecture Page

(Add Screenshot Here)

---

## Future Scope

* Deep Learning Based Fraud Detection
* Graph-Based Fraud Analysis
* Real-Time Kafka Streaming
* Redis Caching Layer
* Cloud Deployment on AWS
* Multi-Tenant Architecture
* AI-Powered Fraud Investigation Assistant

---

## Author

Aachal Gupta

System Design Final Evaluation Project

---

## GitHub Repository

https://github.com/AachalGupta411/securepay-fraud-detection-system
