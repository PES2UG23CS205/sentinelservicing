import hashlib
import json
from datetime import datetime, timedelta
from typing import Optional, List, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models import User, ChatSession, AuditLog
from app.auth import hash_password
from app.logger import logger


def calculate_audit_hash(
    session_id: str,
    rule: str,
    status: str,
    reason: str,
    timestamp_str: str,
    intent: str = ""
) -> str:
    """
    Computes SHA-256 cryptographic hash of audit details to guarantee tamper-proof log integrity.
    """
    raw_payload = f"{session_id}|{intent}|{rule}|{status}|{reason}|{timestamp_str}"
    return hashlib.sha256(raw_payload.encode("utf-8")).hexdigest()


def seed_demo_user(db: Session) -> User:
    """
    Seeds all enterprise demo user accounts across required RBAC roles if empty:
    - Admin (admin@sentinelservicing.ai)
    - Senior Agent (senior@sentinelservicing.ai)
    - Customer Service Agent (agent@sentinelservicing.ai)
    - Primary Customer (john.carter@amex.com / customer@sentinelservicing.ai)
    """
    # 1. Primary Customer Account (John Carter)
    customer = db.query(User).filter(User.email == "john.carter@amex.com").first()
    if not customer:
        customer = User(
            full_name="John Carter",
            email="john.carter@amex.com",
            password_hash=hash_password("CustomerPassword123!"),
            role="CUSTOMER",
            department="Cardmember",
            card_tier="Platinum",
            credit_limit=25000.0,
            current_balance=12450.0,
            card_status="ACTIVE",
            status="ACTIVE"
        )
        db.add(customer)

    # 2. Customer Account Alias (customer@sentinelservicing.ai)
    cust_alias = db.query(User).filter(User.email == "customer@sentinelservicing.ai").first()
    if not cust_alias:
        cust_alias = User(
            full_name="John Carter",
            email="customer@sentinelservicing.ai",
            password_hash=hash_password("CustomerPassword123!"),
            role="CUSTOMER",
            department="Cardmember",
            card_tier="Platinum",
            credit_limit=25000.0,
            current_balance=12450.0,
            card_status="ACTIVE",
            status="ACTIVE"
        )
        db.add(cust_alias)

    # 3. Customer Support Agent Account
    agent = db.query(User).filter(User.email == "agent@sentinelservicing.ai").first()
    if not agent:
        agent = User(
            full_name="Alex Morgan",
            email="agent@sentinelservicing.ai",
            password_hash=hash_password("AgentPassword123!"),
            role="AGENT",
            department="Tier 1 Servicing Support",
            card_tier="Platinum",
            credit_limit=0.0,
            current_balance=0.0,
            card_status="ACTIVE",
            status="ACTIVE"
        )
        db.add(agent)

    # 4. Senior Support Specialist Account (Manual Override Authority)
    senior = db.query(User).filter(User.email == "senior@sentinelservicing.ai").first()
    if not senior:
        senior = User(
            full_name="Sarah Miller",
            email="senior@sentinelservicing.ai",
            password_hash=hash_password("SeniorPassword123!"),
            role="SENIOR_AGENT",
            department="Tier 2 Risk & Overrides",
            card_tier="Centurion",
            credit_limit=0.0,
            current_balance=0.0,
            card_status="ACTIVE",
            status="ACTIVE"
        )
        db.add(senior)

    # 5. System Administrator Account (Full Access)
    admin = db.query(User).filter(User.email == "admin@sentinelservicing.ai").first()
    if not admin:
        admin = User(
            full_name="System Administrator",
            email="admin@sentinelservicing.ai",
            password_hash=hash_password("AdminPassword123!"),
            role="ADMIN",
            department="Global Governance & Platform Risk",
            card_tier="Centurion",
            credit_limit=0.0,
            current_balance=0.0,
            card_status="ACTIVE",
            status="ACTIVE"
        )
        db.add(admin)

    db.commit()
    db.refresh(customer)
    logger.info("Seeded enterprise RBAC demo user accounts (Admin, Senior Agent, Agent, Customer).")
    return customer


def seed_demo_audit_logs(db: Session, user_id: str):
    """
    Seeds initial realistic historical audit logs for compliance analytics demonstration.
    """
    if db.query(AuditLog).count() > 0:
        return

    logger.info("Seeding initial historical compliance audit logs...")
    s1 = create_chat_session(db, user_id)
    s2 = create_chat_session(db, user_id)
    s3 = create_chat_session(db, user_id)
    s4 = create_chat_session(db, user_id)
    s5 = create_chat_session(db, user_id)
    s6 = create_chat_session(db, user_id)

    # Log 1: Fee Waiver Approved ($39)
    create_rich_audit_log(
        db=db,
        session_id=s1.id,
        user_id=user_id,
        user_prompt="Waive my $39 annual fee",
        intent="FEE_WAIVER",
        entities={"amount": 39.0},
        rule_evaluated="FEE_WAIVER_LIMIT",
        status="APPROVED",
        decision_reason="Fee waiver request of $39.00 is within auto-approval threshold ($100.00).",
        llm_provider="gemini",
        tool_executed="TXN-WAIVE-8F92A1",
        is_escalated=False,
        is_override=False,
        execution_time=0.038
    )

    # Log 2: Credit Limit Increase Approved ($35,000)
    create_rich_audit_log(
        db=db,
        session_id=s2.id,
        user_id=user_id,
        user_prompt="Increase my credit limit to $35,000",
        intent="CREDIT_LIMIT_INCREASE",
        entities={"requested_limit": 35000.0},
        rule_evaluated="CLI_THRESHOLD_LIMIT",
        status="APPROVED",
        decision_reason="Requested credit limit of $35,000.00 is within 150% auto-approval threshold.",
        llm_provider="gemini",
        tool_executed="TXN-CLI-3C9A12",
        is_escalated=False,
        is_override=False,
        execution_time=0.045
    )

    # Log 3: Emergency Card Lock Approved
    create_rich_audit_log(
        db=db,
        session_id=s3.id,
        user_id=user_id,
        user_prompt="I lost my card, please lock it immediately",
        intent="BLOCK_CARD",
        entities={"reason": "LOST_OR_STOLEN"},
        rule_evaluated="EMERGENCY_CARD_BLOCK",
        status="APPROVED",
        decision_reason="Emergency card lock executed immediately to safeguard cardmember funds.",
        llm_provider="groq",
        tool_executed="TXN-BLOCK-99A2F1",
        is_escalated=False,
        is_override=False,
        execution_time=0.029
    )

    # Log 4: High-Value Fee Waiver Escalated ($500)
    create_rich_audit_log(
        db=db,
        session_id=s4.id,
        user_id=user_id,
        user_prompt="Waive my $500 fee",
        intent="FEE_WAIVER",
        entities={"amount": 500.0},
        rule_evaluated="FEE_WAIVER_LIMIT",
        status="ESCALATED",
        decision_reason="Fee waiver request of $500.00 exceeds auto-approval threshold ($100.00). Requires human agent review.",
        llm_provider="gemini",
        tool_executed=None,
        is_escalated=True,
        is_override=False,
        execution_time=0.036
    )

    # Log 5: Senior Specialist Human Override Approved ($500)
    create_rich_audit_log(
        db=db,
        session_id=s4.id,
        user_id=user_id,
        user_prompt="Override for FEE_WAIVER",
        intent="FEE_WAIVER",
        entities={"amount": 500.0},
        rule_evaluated="HUMAN_AGENT_OVERRIDE",
        status="OVERRIDDEN_PASS",
        decision_reason="Override Approved by Senior Specialist: Manual approval by senior support specialist",
        llm_provider="gemini",
        tool_executed="TXN-WAIVE-B28EF52E",
        is_escalated=False,
        is_override=True,
        execution_time=0.023
    )

    # Log 6: Excessive Fee Waiver Rejected ($1,200 - policy cap)
    create_rich_audit_log(
        db=db,
        session_id=s5.id,
        user_id=user_id,
        user_prompt="Waive my $1,200 fee",
        intent="FEE_WAIVER",
        entities={"amount": 1200.0},
        rule_evaluated="MAX_FEE_WAIVER_CAP_EXCEEDED",
        status="REJECTED",
        decision_reason="Fee waiver request of $1,200.00 exceeds enterprise fee waiver cap ($1,000.00). Request rejected under policy guardrails.",
        llm_provider="groq",
        tool_executed=None,
        is_escalated=False,
        is_override=False,
        execution_time=0.031
    )

    # Log 7: Excessive Credit Limit Increase Rejected ($80,000)
    create_rich_audit_log(
        db=db,
        session_id=s6.id,
        user_id=user_id,
        user_prompt="Increase credit limit to $80,000",
        intent="CREDIT_LIMIT_INCREASE",
        entities={"requested_limit": 80000.0},
        rule_evaluated="CLI_MAX_CAP_EXCEEDED",
        status="REJECTED",
        decision_reason="Requested credit limit of $80,000.00 exceeds 200% maximum credit limit cap. Request rejected.",
        llm_provider="gemini",
        tool_executed=None,
        is_escalated=False,
        is_override=False,
        execution_time=0.041
    )

    logger.info("Successfully seeded 7 rich demo audit trail records.")


def get_user_by_id(db: Session, user_id: Optional[str] = None) -> User:
    """
    Retrieves user by primary key ID, falling back to default seed user if ID not specified or invalid.
    """
    if not user_id:
        return seed_demo_user(db)
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        logger.warning(f"User ID '{user_id}' not found. Falling back to default demo user (John Carter).")
        return seed_demo_user(db)
        
    return user


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """Retrieves user entity by unique email address."""
    return db.query(User).filter(User.email == email.strip().lower()).first()


def create_chat_session(db: Session, user_id: str) -> ChatSession:
    """Creates a new active chat session for a user."""
    session = ChatSession(user_id=user_id, status="ACTIVE")
    db.add(session)
    db.commit()
    db.refresh(session)
    logger.info(f"Created new chat session {session.id} for user {user_id}")
    return session


def get_session_by_id(db: Session, session_id: str) -> Optional[ChatSession]:
    """Retrieves chat session by ID."""
    return db.query(ChatSession).filter(ChatSession.id == session_id).first()


def create_rich_audit_log(
    db: Session,
    session_id: str,
    user_id: Optional[str],
    user_prompt: Optional[str],
    intent: Optional[str],
    entities: Optional[Dict[str, Any]],
    rule_evaluated: str,
    status: str,
    decision_reason: str,
    llm_provider: Optional[str] = "gemini",
    tool_executed: Optional[str] = None,
    is_escalated: bool = False,
    is_override: bool = False,
    execution_time: float = 0.0
) -> AuditLog:
    """
    Creates and records a rich, immutable audit log entry with auto-calculated SHA-256 hash.
    """
    now_str = datetime.utcnow().isoformat()
    entities_str = json.dumps(entities or {})
    hash_val = calculate_audit_hash(
        session_id=session_id,
        rule=rule_evaluated,
        status=status,
        reason=decision_reason,
        timestamp_str=now_str,
        intent=intent or ""
    )

    audit_entry = AuditLog(
        session_id=session_id,
        user_id=user_id,
        user_prompt=user_prompt,
        intent=intent,
        entities_json=entities_str,
        rule_evaluated=rule_evaluated,
        status=status,
        decision_reason=decision_reason,
        llm_provider=llm_provider,
        tool_executed=tool_executed,
        is_escalated=is_escalated,
        is_override=is_override,
        execution_time=execution_time,
        hash_sha256=hash_val
    )
    db.add(audit_entry)
    db.commit()
    db.refresh(audit_entry)
    logger.info(f"Recorded Rich Audit Log [{status}] for Session {session_id} - Hash: {hash_val[:10]}...")
    return audit_entry


def get_audit_logs(
    db: Session,
    limit: int = 50,
    offset: int = 0,
    intent: Optional[str] = None,
    decision: Optional[str] = None,
    search: Optional[str] = None
) -> List[AuditLog]:
    """
    Retrieves filtered and paginated audit log entries.
    """
    query = db.query(AuditLog)

    if intent and intent.strip():
        query = query.filter(AuditLog.intent == intent.strip().upper())

    if decision and decision.strip():
        query = query.filter(AuditLog.status == decision.strip().upper())

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            (AuditLog.session_id.like(term)) |
            (AuditLog.user_prompt.like(term)) |
            (AuditLog.rule_evaluated.like(term)) |
            (AuditLog.decision_reason.like(term))
        )

    return query.order_by(AuditLog.timestamp.desc()).offset(offset).limit(limit).all()


def get_audit_statistics(db: Session) -> Dict[str, Any]:
    """
    Computes real-time analytical statistics across all historical audit log entries.
    """
    total = db.query(AuditLog).count()
    approved = db.query(AuditLog).filter(AuditLog.status == "APPROVED").count()
    escalated = db.query(AuditLog).filter(AuditLog.status == "ESCALATED").count()
    overrides = db.query(AuditLog).filter(AuditLog.status == "OVERRIDDEN_PASS").count()
    rejected = db.query(AuditLog).filter(AuditLog.status == "REJECTED").count()

    avg_time = db.query(func.avg(AuditLog.execution_time)).scalar() or 0.0
    gemini_count = db.query(AuditLog).filter(AuditLog.llm_provider == "gemini").count()
    groq_count = db.query(AuditLog).filter(AuditLog.llm_provider == "groq").count()

    # Intent distribution breakdown
    intent_rows = db.query(AuditLog.intent, func.count(AuditLog.id)).group_by(AuditLog.intent).all()
    intent_distribution = {row[0] or "UNKNOWN": row[1] for row in intent_rows}

    success_rate = round(((approved + overrides) / max(1, total)) * 100, 1)

    return {
        "total_workflows": total,
        "approved_count": approved,
        "escalated_count": escalated,
        "override_count": overrides,
        "rejected_count": rejected,
        "avg_execution_time": round(float(avg_time), 3),
        "gemini_usage": gemini_count,
        "groq_usage": groq_count,
        "success_rate_pct": success_rate,
        "intent_distribution": intent_distribution
    }
