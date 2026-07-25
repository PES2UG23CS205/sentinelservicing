# SentinelServicing — End-to-End AI Cardmember Servicing Agent

[![CI/CD Pipeline](https://github.com/PES2UG23CS205/SentinelServicing/actions/workflows/ci.yml/badge.svg)](https://github.com/PES2UG23CS205/SentinelServicing/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.11](https://img.shields.io/badge/Python-3.11-3776AB?logo=python&logoColor=white)](https://python.org)
[![Next.js 14](https://img.shields.io/badge/Next.js-14-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![LangGraph](https://img.shields.io/badge/LangGraph-StateGraph-FF6F00)](https://langchain-ai.github.io/langgraph/)

> **American Express Campus Challenge Hackathon Submission 2026**  
> An enterprise-grade, explainable AI cardmember servicing platform combining stateful **LangGraph orchestration**, deterministic **Business Policy Guardrails**, **Dual LLM Engines (Google Gemini 1.5 Flash & Groq LPU)**, **Role-Based Access Control (RBAC)**, **Immutable SHA-256 Cryptographic Audit Trails**, and an **Explainable AI (XAI)** operations dashboard.

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Problem Statement](#-problem-statement)
- [Key Features & Innovations](#-key-features--innovations)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Folder Structure](#-folder-structure)
- [Installation & Quickstart](#-installation--quickstart)
- [Environment Variables](#-environment-variables)
- [Running Locally](#-running-locally)
- [Running with Docker](#-running-with-docker)
- [Pre-Configured Demo Accounts](#-pre-configured-demo-accounts)
- [Screenshots & UI Walkthrough](#-screenshots--ui-walkthrough)
- [Future Work & Roadmap](#-future-work--roadmap)
- [License](#-license)

---

## 🌐 Overview

**SentinelServicing** is an enterprise-grade AI servicing agent designed specifically for financial services and cardmember operations. Built to handle complex, high-velocity servicing workflows—such as fee waivers, credit line increases, dispute handling, and account inquiries—SentinelServicing bridges the gap between conversational AI speed and bank-grade deterministic risk controls.

The system guarantees that **no transaction is executed based purely on unconstrained LLM output**. Instead, every user interaction is governed by a stateful **LangGraph workflow graph** tied to deterministic policy engines, role-based access rules, and immutable cryptographic audit logging.

---

## 🎯 Problem Statement

Modern financial servicing systems face a critical dilemma:
1. **Traditional Rule Engines**: Static, rigid, and require high customer effort, leading to long hold times and friction.
2. **Pure Generative AI / LLMs**: Non-deterministic, prone to hallucinations, lack risk caps, and pose financial, security, and regulatory risks when performing account-altering write actions.

**SentinelServicing resolves this dilemma by delivering:**
* **Deterministic Risk Control**: Strict automated financial caps (e.g., fee waivers $\le \$100$ auto-approved, caps at $\$1,000$).
* **Human-in-the-Loop Escalation**: Instant 3-second structured agent briefings when policies require manual authorization.
* **Complete Regulatory Transparency**: Explainable AI (XAI) output breakdown and SHA-256 cryptographic audit verification for compliance (CFPB, FCRA, EU AI Act).

---

## ✨ Key Features & Innovations

* **🤖 Stateful LangGraph Workflow Engine**: Decouples conversational intelligence from business logic into clean state nodes: Intent Extraction $\rightarrow$ Policy Verification $\rightarrow$ Execution / Escalation $\rightarrow$ Response Generation.
* **🛡️ Deterministic Policy Engine**: Hard financial limits enforced before execution (e.g., Auto-Fee Waiver: $\le \$100$, Fee Waiver Cap: $\$1,000$, Auto Credit Line Increase: $150\%$).
* **📊 Explainable AI (XAI) Dashboard**: 9-section structured transparency report for every decision, including confidence score, rule matching, policy threshold comparison, and PDF-ready JSON export.
* **⚡ Dual LLM Engine with Auto-Fallback**: Primary engine on **Google Gemini 1.5 Flash** with low-latency automatic fallback to **Groq LPU (Llama-3.1-8b)**.
* **🔐 Cryptographic Compliance Audit Trail**: Every servicing action logs an immutable audit event secured with SHA-256 checksum chains.
* **📈 Real-Time NOC Operations Center (`/ops`)**: Live telemetry dashboard monitoring active LLM status, RPM throughput, P95 SLA latencies, and real-time execution logs with 3-second auto-polling.
* **🔑 BCrypt & JWT Role-Based Access Control (RBAC)**: Enforces role permissions across Cardmembers, Support Agents, Senior Agents, and System Admins.

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    CLIENT[Next.js 14 Dashboard / & /ops & /admin] -->|REST + JWT Auth| FASTAPI[FastAPI Gateway Port 8000]

    FASTAPI --> AUTH[JWT & BCrypt RBAC Middleware]
    AUTH --> LANGGRAPH[LangGraph Workflow Engine]

    subgraph WorkflowState ["LangGraph State Machine"]
        INTENT[1. Intent & Entity Node] --> POLICY[2. Business Policy Engine]
        POLICY -->|APPROVED| TOOL[3. Banking Write APIs]
        POLICY -->|ESCALATE| BRIEF[4. Human Agent 3-Sec Briefing]
        POLICY -->|REJECTED| REJECT[5. Policy Rejection Guard]
        
        TOOL --> RESP[6. LLM Response Generator]
        BRIEF --> RESP
        REJECT --> RESP
    end

    LANGGRAPH --> WorkflowState
    
    RESP --> LLM_SERVICE[LLM Service Layer]
    LLM_SERVICE -->|Primary| GEMINI[Google Gemini 1.5 Flash]
    LLM_SERVICE -->|Fallback| GROQ[Groq LPU Llama-3.1]

    WorkflowState --> AUDIT[(SQLite DB & SHA-256 Audit Trail)]
```

---

## 🛠️ Tech Stack

### **Frontend**
* **Framework**: Next.js 14 (Pages Router) with TypeScript
* **Styling**: Tailwind CSS & Lucide React Icons
* **State & HTTP**: Axios Interceptors, React Hooks

### **Backend**
* **Framework**: Python 3.11, FastAPI, Pydantic v2
* **Database & ORM**: SQLite 3, SQLAlchemy 2.0 ORM
* **Security & Auth**: PyJWT, BCrypt Password Hashing, HTTPBearer Guards

### **AI & Workflow Orchestration**
* **Orchestrator**: LangGraph StateGraph Engine
* **LLM Providers**: Google Gemini 1.5 Flash API (Primary), Groq LPU API (Fallback)

### **DevOps & Infrastructure**
* **Containers**: Docker, Multi-Stage Dockerfiles, Docker Compose v2
* **CI/CD**: GitHub Actions (`.github/workflows/ci.yml`)

---

## 📁 Folder Structure

```
SentinelServicing/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI/CD Pipeline
├── backend/
│   ├── app/
│   │   ├── api/                 # API Routes (v1/auth, servicing, admin, monitoring)
│   │   ├── core/                # JWT Auth, Security, Database Config
│   │   ├── db/                  # SQLAlchemy Models & Database Initialization
│   │   ├── services/            # LangGraph Workflow, Policy Engine, LLM Services
│   │   ├── config.py            # Pydantic Settings & Environment Loaders
│   │   └── main.py              # FastAPI Application Entrypoint
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI Components & Navigation
│   │   ├── pages/               # Page Routes (index, login, admin, ops)
│   │   ├── styles/              # Global CSS & Tailwind Configurations
│   │   └── utils/               # Axios Client & Helper Utilities
│   ├── .dockerignore
│   ├── .env.local.example
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
├── .env.example                 # Root Environment Template
├── .gitignore                   # Git Exclusions
├── docker-compose.yml           # Multi-Container Deployment Orchestration
├── DEMO_GUIDE.md                # Hackathon Demo & Script Guide
├── DEPLOYMENT.md              # Production Deployment Manual
├── PRESENTATION_DECK.md         # Hackathon Presentation Reference
├── LICENSE                      # MIT License
└── README.md                    # System Documentation
```

---

## ⚙️ Environment Variables

Copy `.env.example` to `.env` and fill in the required keys:

| Variable Name | Description | Default / Example Value |
| :--- | :--- | :--- |
| `APP_NAME` | Service Identifier | `SentinelServicing` |
| `APP_ENV` | Runtime Environment | `production` |
| `PORT` | FastAPI Service Port | `8000` |
| `DATABASE_URL` | SQLAlchemy Connection URL | `sqlite:///./sentinel.db` |
| `LLM_PROVIDER` | Active LLM Provider (`gemini` or `groq`) | `gemini` |
| `GEMINI_API_KEY` | Google Gemini API Key | `your_google_gemini_api_key_here` |
| `GROQ_API_KEY` | Groq LPU API Key | `your_groq_api_key_here` |
| `JWT_SECRET_KEY` | JWT Signing Secret Key | `your_jwt_secret_key_here` |
| `NEXT_PUBLIC_API_BASE_URL` | Frontend API Base Gateway | `http://localhost:8000/api/v1` |

---

## 🚀 Installation & Quickstart

### Prerequisites
* **Python**: 3.11+
* **Node.js**: 20+
* **Docker & Docker Compose**: (Optional, for containerized execution)

---

## 💻 Running Locally

### 1. Backend Setup (FastAPI)
```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment file
cp .env.example .env

# Run FastAPI backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
* Backend API: `http://localhost:8000`
* OpenAPI Documentation: `http://localhost:8000/docs`

### 2. Frontend Setup (Next.js)
```bash
# Open a new terminal and navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Configure local environment
cp .env.local.example .env.local

# Run Next.js development server
npm run dev
```
* Frontend Portal: `http://localhost:3000`

---

## 🐳 Running with Docker

Deploy both backend and frontend microservices using Docker Compose in a single command:

```bash
# Copy environment configuration
cp .env.example .env

# Build and launch microservices
docker compose up --build -d
```

* **Frontend Dashboard**: `http://localhost:3000`
* **NOC Operations Center**: `http://localhost:3000/ops`
* **Audit & Governance Dashboard**: `http://localhost:3000/admin`
* **FastAPI Docs**: `http://localhost:8000/docs`

---

## 🔑 Pre-Configured Demo Accounts

| Role | Email Address | Password | Landing Page & Capabilities |
| :--- | :--- | :--- | :--- |
| 👑 **System Admin** | `admin@sentinelservicing.ai` | `AdminPassword123!` | Audit Dashboard (`/admin`), Ops Center (`/ops`) |
| 🛡️ **Senior Agent** | `senior@sentinelservicing.ai` | `SeniorPassword123!` | 1-Click Override Authority (`/`), Ops Center (`/ops`) |
| 🎧 **Support Agent** | `agent@sentinelservicing.ai` | `AgentPassword123!` | Tier 1 Servicing Portal (`/`) |
| 💳 **Cardmember** | `customer@sentinelservicing.ai` | `CustomerPassword123!` | Cardmember Servicing Portal (`/`) |

---

## 🖼️ Screenshots & UI Walkthrough

### 1. Cardmember Servicing Portal (`/`)
* Interactive conversational interface with quick prompt chips for common servicing actions (Fee Waiver, CLI, Interest Dispute).
* Real-time policy status badge rendering (`APPROVED`, `ESCALATED`, `REJECTED`).

### 2. Explainable AI (XAI) Panel
* Expandable 9-section report showing intent confidence, rule engine matching, risk thresholds, and raw JSON export capabilities.

### 3. Immutable Audit Dashboard (`/admin`)
* Real-time charts for workflow throughput, success rates, SLA latencies, and SHA-256 hash checksum audit trails.

### 4. Real-Time NOC Operations Center (`/ops`)
* Real-time engine health status (`LANGGRAPH + GEMINI`), RPM graphs, queue telemetry, and live event log stream.

---

## 🔮 Future Work & Roadmap

- [ ] **Multi-Bank Core Banking Adapters**: Plaid & ISO 20022 messaging integrations.
- [ ] **Autonomous Vector Memory**: Long-term conversational retrieval via Milvus / Qdrant.
- [ ] **Voice Servicing Integration**: Low-latency WebRTC streaming voice servicing agent.
- [ ] **Advanced Compliance Rule Engine**: Dynamic OPA (Open Policy Agent) RegTech policy loading.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for more information.
