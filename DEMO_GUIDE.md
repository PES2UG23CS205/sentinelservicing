# SentinelServicing — Hackathon Live Presentation & Judging Guide

> **American Express Campus Challenge Hackathon 2026**

---

## 🕒 5-Minute Live Presentation Script

### Minute 0:00 – 0:45: The Problem & Vision
* **Presenter**: "Traditional banking customer servicing is trapped between slow manual phone calls and dumb rule-based chatbots that fail on complex queries. SentinelServicing solves this by combining stateful AI agent workflows with deterministic enterprise policy guardrails."

### Minute 0:45 – 1:45: Demo 1 - Automated Instant Servicing (`/`)
* **Action**: Log in as `John Carter` (`customer@sentinelservicing.ai`).
* **Action**: Click prompt **"Waive $39 Fee (Approved)"**.
* **Highlight**: Show instant execution:
  - Intent classified as `FEE_WAIVER`, `$39.00` parsed.
  - Policy Engine verifies `$39.00 <= $100.00` threshold $\longrightarrow$ **`APPROVED`**.
  - Banking write API executes: Account balance updated live from `$12,450.00` to `$12,411.00`.
  - Transaction reference `TXN-WAIVE-...` generated.

### Minute 1:45 – 2:45: Demo 2 - Explainable AI (XAI Panel)
* **Action**: Scroll down to the **Enterprise AI Decision Explainability Panel**.
* **Highlight**:
  - Show the 9-Section breakdown (Intent Confidence $98\%$, Policy Rule `FEE_WAIVER_LIMIT`, Risk Level `LOW`, SHA-256 Checksum).
  - Click **"PDF-Ready JSON"** button to demonstrate exportability for regulatory compliance.

### Minute 2:45 – 3:45: Demo 3 - Risk Exception & 1-Click Senior Agent Override
* **Action**: Switch role to `Sarah Miller` (Senior Support Specialist).
* **Action**: Submit prompt `"Waive my $500 fee"`.
* **Highlight**:
  - Policy Engine detects `$500.00 > $100.00` threshold $\longrightarrow$ Status becomes **`ESCALATED`**.
  - 3-Second Context Briefing Card generated.
  - Click **"1-Click Approve Override"**.
  - Show state transition to **`APPROVED`** and audit entry recorded under `OVERRIDDEN_PASS`.

### Minute 3:45 – 4:30: Demo 4 - Immutable Audit Trail & Analytics (`/admin`)
* **Action**: Click **"Audit & Governance"** in Navbar.
* **Highlight**:
  - Show total workflow count, approval ratios, average latency, and cryptographic SHA-256 hash verification.
  - Filter logs by `ESCALATED` or `REJECTED`.
  - Click **"Export CSV Audit Trail"**.

### Minute 4:30 – 5:00: Demo 5 - Real-Time Operations Center (`/ops`) & Architecture Wrap-Up
* **Action**: Click **"Ops Center"** in Navbar.
* **Highlight**:
  - Show 3-second live auto-polling telemetry, active LLM engine status (`LANGGRAPH + GEMINI`/`GROQ`), and real-time operations event stream.
  - Conclude: "SentinelServicing is 100% production-ready, containerized with Docker, and fully tested."

---

## 🔐 Credentials Cheat Sheet for Presenter

* 👑 **Admin**: `admin@sentinelservicing.ai` / `AdminPassword123!`
* 🛡️ **Senior Agent**: `senior@sentinelservicing.ai` / `SeniorPassword123!`
* 🎧 **Support Agent**: `agent@sentinelservicing.ai` / `AgentPassword123!`
* 💳 **Cardmember**: `customer@sentinelservicing.ai` / `CustomerPassword123!`
