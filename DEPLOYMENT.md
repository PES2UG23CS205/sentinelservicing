# SentinelServicing — Enterprise Deployment & Production Operations Guide

## Executive Overview
This document outlines the production deployment, containerization, configuration management, and CI/CD operations for **SentinelServicing**, the American Express Enterprise AI Servicing & Risk Governance Platform.

---

## 1. Environment Configuration

### Required Environment Variables
Create a production `.env` file in the project root based on `.env.example`:

| Environment Variable | Recommended Value | Description |
| :--- | :--- | :--- |
| `APP_NAME` | `SentinelServicing` | Platform Application Name |
| `APP_ENV` | `production` | Environment mode (`development`, `staging`, `production`) |
| `DEBUG` | `False` | Disables debug logs and stack traces in API responses |
| `PORT` | `8000` | FastAPI Backend Server Port |
| `DATABASE_URL` | `sqlite:///./data/sentinel.db` | SQLAlchemy SQLite Database URI |
| `LLM_PROVIDER` | `gemini` | Primary LLM Provider (`gemini` or `groq`) |
| `GEMINI_API_KEY` | `your_production_gemini_key` | Google Gemini 1.5 Flash API Key |
| `GROQ_API_KEY` | `your_production_groq_key` | Groq LPU API Key (Fallback Engine) |
| `JWT_SECRET_KEY` | `strong_cryptographic_secret` | Secret key used for signing JWT tokens |
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8000/api/v1` | Public API Base URL accessible by client browser |

---

## 2. Docker & Containerized Orchestration

### Prerequisites
* Docker Engine v24.0+
* Docker Compose v2.20+

### Step-by-Step Container Deployment

1. **Clone the Repository**:
   ```bash
   git clone https://github.com/amex-hackathon/SentinelServicing.git
   cd SentinelServicing
   ```

2. **Configure Production Environment**:
   ```bash
   cp .env.example .env
   # Edit .env and supply GEMINI_API_KEY / GROQ_API_KEY
   ```

3. **Build & Start Services with Docker Compose**:
   ```bash
   docker-compose up --build -d
   ```

4. **Verify Container Health**:
   ```bash
   docker-compose ps
   ```
   Both `sentinel_backend` and `sentinel_frontend` should report status `healthy` / `running`.

5. **Access Live Services**:
   - **Frontend Application**: `http://localhost:3000`
   - **FastAPI API Documentation**: `http://localhost:8000/docs`
   - **Health Check Endpoint**: `http://localhost:8000/api/v1/health`

---

## 3. Local Non-Docker Production Running

If running directly without Docker:

### Backend Startup:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### Frontend Startup:
```bash
cd frontend
npm ci
npm run build
npm start
```

---

## 4. Continuous Integration & Continuous Delivery (CI/CD)

The project includes a GitHub Actions pipeline configured in `.github/workflows/ci.yml`.

### Pipeline Stages
1. **`backend-test-and-lint`**: Checks Python syntax and verifies FastAPI startup importability.
2. **`frontend-build-and-lint`**: Installs dependencies and runs Next.js production build (`npm run build`).
3. **`docker-build-verification`**: Builds multi-stage Docker images for backend and frontend.

---

## 5. Security & Risk Governance Best Practices

1. **Never Commit Secrets**: Ensure `.env` is listed in `.gitignore`.
2. **Disable Debug Mode**: Always set `DEBUG=False` in production.
3. **Audit Trail Cryptographic Hashing**: All decision events generate a SHA-256 checksum stored in `audit_logs`.
4. **Role-Based Access Control (RBAC)**: Protect sensitive endpoints (`/override`, `/users`) using signed HS256 JWT tokens.
