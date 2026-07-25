import uuid
from datetime import datetime
from typing import List, Optional
from sqlalchemy import String, Float, DateTime, ForeignKey, Text, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.database import Base


class User(Base):
    """
    Cardmember and Enterprise Staff User Entity for SentinelServicing.
    Supports Role-Based Access Control (RBAC): CUSTOMER, AGENT, SENIOR_AGENT, ADMIN.
    """
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    full_name: Mapped[str] = mapped_column(String(100), nullable=False)
    email: Mapped[str] = mapped_column(String(120), unique=True, nullable=False)
    password_hash: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    role: Mapped[str] = mapped_column(String(30), nullable=False, default="CUSTOMER")  # CUSTOMER, AGENT, SENIOR_AGENT, ADMIN
    department: Mapped[str] = mapped_column(String(50), nullable=False, default="Servicing")
    card_tier: Mapped[str] = mapped_column(String(50), nullable=False, default="Platinum")
    credit_limit: Mapped[float] = mapped_column(Float, nullable=False, default=25000.0)
    current_balance: Mapped[float] = mapped_column(Float, nullable=False, default=12450.0)
    card_status: Mapped[str] = mapped_column(String(30), nullable=False, default="ACTIVE")
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="ACTIVE")  # ACTIVE, INACTIVE, SUSPENDED
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    sessions: Mapped[List["ChatSession"]] = relationship(
        "ChatSession", back_populates="user", cascade="all, delete-orphan"
    )


class ChatSession(Base):
    """
    Chat Session Entity tracking active or historical servicing interactions.
    """
    __tablename__ = "chat_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(String(36), ForeignKey("users.id"), nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False, default="ACTIVE")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=datetime.utcnow, onupdate=datetime.utcnow
    )

    # Relationships
    user: Mapped["User"] = relationship("User", back_populates="sessions")
    audit_logs: Mapped[List["AuditLog"]] = relationship(
        "AuditLog", back_populates="session", cascade="all, delete-orphan"
    )


class AuditLog(Base):
    """
    Audit Log Entity providing an immutable, SHA-256 hashed compliance log.
    Ensures verifiable decision trails for financial policy evaluation and governance.
    """
    __tablename__ = "audit_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id: Mapped[str] = mapped_column(String(36), ForeignKey("chat_sessions.id"), nullable=False)
    user_id: Mapped[Optional[str]] = mapped_column(String(36), nullable=True)
    user_prompt: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    intent: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    entities_json: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    rule_evaluated: Mapped[str] = mapped_column(String(100), nullable=False)
    status: Mapped[str] = mapped_column(String(30), nullable=False)  # APPROVED, ESCALATED, REJECTED, OVERRIDDEN_PASS
    decision_reason: Mapped[str] = mapped_column(Text, nullable=False)
    llm_provider: Mapped[Optional[str]] = mapped_column(String(30), nullable=True, default="gemini")
    tool_executed: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    is_escalated: Mapped[bool] = mapped_column(Boolean, default=False)
    is_override: Mapped[bool] = mapped_column(Boolean, default=False)
    execution_time: Mapped[float] = mapped_column(Float, default=0.0)
    hash_sha256: Mapped[str] = mapped_column(String(64), nullable=False)
    timestamp: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    # Relationships
    session: Mapped["ChatSession"] = relationship("ChatSession", back_populates="audit_logs")
