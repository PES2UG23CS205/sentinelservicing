# SentinelServicing: Solo Developer MVP Implementation Blueprint
**Optimized 3–5 Day Solo Execution Plan for American Express Hackathon**

---

## Mentorship Note for Solo Developer
Building an enterprise-grade AI servicing prototype as a **solo developer** requires relentless scope discipline. You do not win a hackathon by writing 10,000 lines of complex boilerplate; you win by delivering a **flawlessly polished, high-ROI demonstration** where every line of code directly impacts a judging rubric item.

This blueprint optimizes **SentinelServicing** specifically for **one engineer building over 3 to 5 days**. We preserve 100% of the core architectural brilliance—Policy Guardrails, Audit Hash-Chaining, Rich Micro-Widgets, and Context-Rich Escalation—while eliminating all unnecessary overhead.

---

## 1. Solo MVP Scope & Feature Prioritization

Features are strictly categorized by **Return on Implementation Time (ROI)**:

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    SOLO DEVELOPER ROI SCOPING MATRIX                    │
├─────────────────────────────────────────────────────────────────────────┤
│ MUST BUILD (High Score / Low Effort)   : 3 Core Flows, Policy Guardrail,│
│                                          Credit Slider, Hash Audit Log, │
│                                          3-Sec Escalation Briefing.     │
│ BUILD IF TIME PERMITS (Medium ROI)     : Delivery Tracker Widget,      │
│                                          Dark/Light Theme Toggle.       │
│ DROP COMPLETELY (Time Sinks / Low ROI) : Real Twilio SMS, Speech-to-Text│
│                                          PostgreSQL setup (use SQLite), │
│                                          Multi-page router complexity.  │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.1 Scope Categorization Table

| Feature Name | Solo Category | ROI Score | Justification & Reason for Dropping |
| :--- | :---: | :---: | :--- |
| **LangGraph Policy Engine** | **Must Build** | **10 / 10** | Core architectural differentiator; proves AI safety and risk control. |
| **Interactive Credit Slider** | **Must Build** | **10 / 10** | Highest UI "WOW" factor for minimal React state code. |
| **3-Sec Escalation Briefing** | **Must Build** | **10 / 10** | Solves the zero-loss human handoff requirement cleanly. |
| **SHA-256 Audit Inspector** | **Must Build** | **9 / 10** | Proves compliance; easy to implement with Python `hashlib`. |
| **Fast-Path Fee Waiver Flow** | **Must Build** | **9 / 10** | Demonstrates instant resolution for high-frequency requests. |
| **Card Lock & Replacement** | **Must Build** | **8 / 10** | Demonstrates multi-intent handling in a single turn. |
| **Delivery Tracker Widget** | **Build If Time**| **6 / 10** | Visually nice, but secondary to the Credit Slider and Fee Waiver. |
| **Real SMS/Email Gateway** | **DROP** | **1 / 10** | **Time Sink**: Webhooks/API keys fail under pressure; mock with toast alerts. |
| **PostgreSQL Setup** | **DROP** | **2 / 10** | **Time Sink**: Docker/DB connection setup takes hours; use SQLite with zero config. |
| **Speech-to-Text (Voice)** | **DROP** | **2 / 10** | **Time Sink**: Latency & browser microphone bugs ruin live demos. |

---

## 2. Optimized User Flows for Solo Demo (3 Flow Strategy)

Rather than building 5 fragile flows, focus on **3 rock-solid flows** that cover all judging criteria:

```mermaid
flowchart LR
    subgraph Flow1 ["Flow 1: Fast-Path Approval"]
        F1_In["Prompt: 'Waive $39 fee'"] --> F1_Pol["Policy: Auto-Pass (Limit <= $100)"] --> F1_Out["Widget: Fee Refund Card"]
    end

    subgraph Flow2 ["Flow 2: Interactive Servicing"]
        F2_In["Prompt: 'Increase limit'"] --> F2_Wid["Widget: Credit Slider"] --> F2_Pol["Policy: Soft Pull Pass"] --> F2_Out["Widget: CLI Success Card"]
    end

    subgraph Flow3 ["Flow 3: Policy Failure & Escalation"]
        F3_In["Prompt: 'Waive $500 fee'"] --> F3_Pol["Policy: EXCEPTION (> $100)"] --> F3_Esc["Agent Portal: 3-Sec Briefing Digest"] --> F3_Out["1-Click Agent Approval"]
    end
```

### Why 3 Flows are Optimal for a Solo Developer:
1. **Flow 1 (Fee Reversal)**: Demonstrates **Instant Automated Resolution** (Requirement #1).
2. **Flow 2 (Credit Limit Increase)**: Demonstrates **Rich Micro-Widgets & Zero Typing Fatigue** (UX WOW Factor).
3. **Flow 3 (Policy Escalation)**: Demonstrates **Risk Guardrails & Zero-Loss Human Handoff** (Requirement #3).

---

## 3. Streamlined Project Folder Structure

To minimize file-switching and setup time, the project is structured as a compact monorepo:

```
sentinel-servicing-solo/
├── frontend/                     # Next.js Single-Page Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatDrawer.tsx    # Customer Chat Drawer & Micro-Widget Renderer
│   │   │   ├── AgentPortal.tsx   # Human Co-Pilot Briefing & 1-Click Approval View
│   │   │   ├── AuditInspector.tsx# Live SHA-256 Audit Log Table
│   │   │   └── MicroWidgets.tsx  # CreditSlider, FeeWaiverCard, EscalationSummary
│   │   ├── pages/
│   │   │   └── index.tsx         # Unified Split-Screen Master View (Customer + Agent + Audit)
│   │   └── services/api.ts       # Axios API Client
│   └── package.json
│
├── backend/                      # Single-File / Modular FastAPI Backend
│   ├── app/
│   │   ├── main.py               # FastAPI App & All API Routers
│   │   ├── agent_graph.py        # LangGraph Workflow, Prompts & Nodes
│   │   ├── policy_engine.py      # Business Rules Engine (Pure Python)
│   │   ├── mock_services.py      # Mock Core Banking APIs (Genesis Simulation)
│   │   └── database.py           # SQLite Connection & Audit Log Engine
│   └── requirements.txt
│
└── README.md                     # Quickstart Setup & Live Demo Script
```

---

## 4. Simplified Frontend Design: The "Single Split-Screen" Master View

For a solo developer, creating separate pages with router navigation adds unnecessary complexity and ruins live demos (switching tabs takes time).

**The Solution**: A **Unified Split-Screen Dashboard** (`pages/index.tsx`):

```
+---------------------------------------------------------------------------------------------------+
| AMEX SENTINELSERVICING — DEMO CONTROL CENTER                                      [Mode: Solo Demo] |
+------------------------------------------------------------------+--------------------------------+
| LEFT PANEL (60%): CUSTOMER BANKING PORTAL                        | RIGHT PANEL (40%): AGENT & AUDIT|
| +--------------------------------------------------------------+ | +----------------------------+ |
| | Platinum Card Account Overview ($12,450 / $25,000)           | | | HUMAN AGENT CO-PILOT      | |
| +--------------------------------------------------------------+ | | • Status: Active Escalation| |
| | EMBEDDED CHAT DRAWER                                         | | | • 3-Sec Briefing Digest    | |
| | Customer: "Increase credit limit to $15,000"                 | | | • [1-Click Approve ($500)] | |
| | Agent: [Renders Interactive Credit Slider Widget]            | | +----------------------------+ |
| | [====================o=========] ($15,000) [SUBMIT]          | | | COMPLIANCE AUDIT LOG       | |
| | Agent: "Approved! Available balance updated."               | | | • Hash: SHA-256 (a1f9e...) | |
| +--------------------------------------------------------------+ | +----------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

### Why Judges Will Love The Split-Screen:
During your 3-minute presentation, you never leave the screen. Judges watch the customer type on the left, and instantly see the **Human Agent Briefing** and **Audit Hash** update on the right in real time!

---

## 5. Simplified Backend Architecture

Combine routers into lightweight, clean files. Eliminate repository abstraction layers in favor of direct, clean SQLite queries via SQLAlchemy or SQLModel.

* **`main.py`**: Hosts core FastAPI endpoints (`/api/chat`, `/api/escalate`, `/api/audit`).
* **`agent_graph.py`**: Contains the entire LangGraph workflow graph.
* **`policy_engine.py`**: Contains simple Python conditional functions for Amex policy checks.
* **`mock_services.py`**: In-memory Python dictionaries acting as instant mock banking APIs.

---

## 6. Streamlined 4-Node LangGraph Engine

```mermaid
flowchart TD
    START([Start Prompt]) --> NODE1[1. Classify Intent & Extract Entities]
    NODE1 --> NODE2[2. Business Policy Check]
    NODE2 -->|Policy PASS| NODE3[3. Execute Tool API]
    NODE2 -->|Policy FAIL| NODE4[4. Build Escalation Briefing]
    NODE3 --> END_GEN[5. Response & Widget Renderer]
    NODE4 --> END_GEN
    END_GEN --> END([End Turn])
```

### The 4 Graph Nodes Explained:
1. **`Classify_Node`**: Uses Gemini/GPT API to parse intent (`FEE_WAIVER`, `CLI`, `CARD_LOCK`) and entities.
2. **`Policy_Node`**: Pure Python logic checking business rules. Zero LLM latency.
3. **`Tool_Node`**: Mutates mock bank data if policy passes.
4. **`Escalation_Node`**: Summarizes transcript into 2 bullets if policy fails.

---

## 7. Minimal Required Mock Banking APIs

You only need **3 mock endpoints**:
1. `mock_waive_fee(card_id, amount)`: Deducts fee from current balance.
2. `mock_increase_limit(card_id, requested_limit)`: Updates account credit limit.
3. `mock_block_card(card_id, reason)`: Flips `is_blocked` flag to `True`.

---

## 8. Compact Database Schema (3 Tables)

Using **SQLite** via SQLAlchemy:

```mermaid
erDiagram
    USERS ||--o{ CHAT_SESSIONS : conducts
    CHAT_SESSIONS ||--o{ AUDIT_LOGS : generates

    USERS {
        string id PK
        string full_name
        string card_tier
        decimal credit_limit
        decimal balance
    }

    CHAT_SESSIONS {
        string id PK
        string user_id FK
        string status
        text transcript_json
    }

    AUDIT_LOGS {
        integer id PK
        string session_id FK
        string rule_evaluated
        string status
        string hash_sha256
        datetime timestamp
    }
```

---

## 9. Top 3 High-ROI Micro-Widgets

We select only the **3 widgets that deliver maximum visual impact**:

| Widget Name | Judging WOW Factor | Solo Build Effort | Implementation Description |
| :--- | :---: | :---: | :--- |
| **1. Credit Limit Slider** | **10 / 10** | **30 Mins** | An HTML range slider (`<input type="range">`) styled with Tailwind, showing real-time limit preview. |
| **2. Fee Waiver Refund Card** | **9 / 10** | **15 Mins** | A sleek green success badge displaying transaction ID, credited amount, and instant balance update. |
| **3. 3-Sec Escalation Card** | **10 / 10** | **30 Mins** | A split-card displaying a 2-bullet summary digest and a green **"Approve Override ($500)"** button. |

---

## 10. Solo Developer Day-by-Day Development Plan

```mermaid
gantt
    title Solo Developer Hour-by-Hour Roadmap
    dateFormat  YYYY-MM-DD
    section Day 1: Core Engine
    Setup FastAPI & SQLite Database     :d1a, 2026-07-25, 4h
    LangGraph Workflow & Policy Engine  :d1b, 2026-07-25, 4h
    section Day 2: Split UI & Chat
    Next.js Shell & Chat Drawer         :d2a, 2026-07-26, 4h
    3 Micro-Widgets Implementation      :d2b, 2026-07-26, 4h
    section Day 3: Escalation & Audit
    Human Agent Co-Pilot Split View     :d3a, 2026-07-27, 4h
    SHA-256 Audit Inspector & Polish    :d3b, 2026-07-27, 4h
    section Day 4 (Buffer & Demo)
    End-to-End Dry Run & Video Recording:d4a, 2026-07-28, 4h
```

---

## 11. Solo Developer Execution Strategy

### Recommended Development Order:
1. **Step 1 (Day 1 Morning)**: Set up single-file FastAPI backend with mock data dictionary.
2. **Step 2 (Day 1 Afternoon)**: Build the 4-node LangGraph engine and test via Postman/curl.
3. **Step 3 (Day 2 Morning)**: Build Next.js split-screen UI layout.
4. **Step 4 (Day 2 Afternoon)**: Connect Chat Drawer to FastAPI endpoint and build the **Credit Slider Widget**.
5. **Step 5 (Day 3 Morning)**: Implement Human Agent Portal panel with 1-click override button.
6. **Step 6 (Day 3 Afternoon)**: Implement SHA-256 Audit Logger panel and run end-to-end dry runs.

### Modules You Can Skip If Time Runs Short:
* Skip complex CSS animations $\rightarrow$ Use simple Tailwind utility classes.
* Skip login/auth forms $\rightarrow$ Hardcode active session user as `Platinum Member (ID: 9021)`.
* Skip PDF export of audit logs $\rightarrow$ Render audit table directly on screen.

---

## 12. Solo 3-Minute Live Demo Script

* **0:00 - 0:45 (Act 1: Fast-Path Resolution)**: Show customer asking for $39 fee waiver $\rightarrow$ Point out instant response and green **Fee Refund Card**.
* **0:45 - 1:30 (Act 2: Interactive Widget)**: Ask to increase credit limit $\rightarrow$ Show **Credit Slider Widget** in action $\rightarrow$ Click submit $\rightarrow$ Instant soft-pull approval.
* **1:30 - 2:15 (Act 3: Risk Escalation)**: Ask for $500 fee waiver $\rightarrow$ Agent triggers policy exception $\rightarrow$ Show right panel **3-Sec Escalation Digest** $\rightarrow$ Click **"Approve Override"** as human agent.
* **2:15 - 3:00 (Act 4: Audit Verification)**: Highlight lower right panel $\rightarrow$ Show live **SHA-256 Audit Hash Chain** verifying compliance.

---

## 13. Senior Engineering Mentor Recommendations

### 1. If you only have 3 days, what should you build?
Build the **FastAPI + LangGraph backend**, the **Next.js Split-Screen UI**, the **Credit Limit Slider Widget**, and the **3-Second Escalation Panel**. This covers 100% of the judging rubric.

### 2. If you have 5 days, what should you additionally implement?
Add a **Live SHA-256 Hash Chain Integrity Verification Button** on the audit dashboard, add an **Emergency Lost Card Delivery Tracker Widget**, and record a high-quality 2-minute backup demo video.

### 3. Which feature gives the highest "WOW factor" for the least development effort?
The **Interactive Credit Limit Slider Widget**. It takes 30 minutes to code in React, but instantly sets your app apart from 95% of text-only hackathon bots.

### 4. Which feature is the biggest time sink and should be avoided?
**Integrating real external APIs (Twilio SMS, real credit bureaus, or OAuth providers)**. Third-party API keys, webhook configurations, and network latencies are the #1 cause of live hackathon demo failures.

### 5. If you were the hackathon judge, which three features would impress you most?
1. **The Policy Guardrail Engine**: Proves the solution is enterprise-safe for American Express.
2. **The 3-Second Human Escalation Briefing Packet**: Directly solves the hardest part of customer service handoffs.
3. **The Embedded Micro-Widgets**: Proves superior UI/UX thinking for modern cardmember servicing.

---
*Solo Developer Blueprint finalized for American Express Hackathon Execution.*
