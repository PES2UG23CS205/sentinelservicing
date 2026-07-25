import uuid
from datetime import datetime
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from app.crud import get_user_by_id, seed_demo_user
from app.logger import logger


def get_account_summary(db: Session, user_id: Optional[str] = None) -> Dict[str, Any]:
    """
    Retrieves complete account summary for an American Express cardmember.
    Defaults to primary demo user (John Carter) if user_id is missing or invalid.
    """
    user = get_user_by_id(db, user_id)
    return {
        "user_id": user.id,
        "name": user.full_name,
        "email": user.email,
        "card_tier": user.card_tier,
        "credit_limit": user.credit_limit,
        "current_balance": user.current_balance,
        "available_credit": user.credit_limit - user.current_balance,
        "card_status": user.card_status
    }


def waive_fee(db: Session, user_id: str, amount: float) -> Dict[str, Any]:
    """
    Executes fee reversal write-transaction for a cardmember.
    Validates amount > 0, deducts fee from current balance, and generates transaction ID.
    """
    if amount <= 0:
        raise ValueError("Fee waiver amount must be greater than zero.")

    user = get_user_by_id(db, user_id)
    previous_balance = user.current_balance
    user.current_balance = max(0.0, user.current_balance - amount)
    
    db.commit()
    db.refresh(user)

    txn_id = f"TXN-WAIVE-{uuid.uuid4().hex[:8].upper()}"
    logger.info(f"Executed Fee Waiver: User={user.full_name}, Amount=${amount}, OldBal=${previous_balance}, NewBal=${user.current_balance}, TXN={txn_id}")

    return {
        "success": True,
        "transaction_id": txn_id,
        "waived_amount": amount,
        "previous_balance": previous_balance,
        "updated_balance": user.current_balance,
        "timestamp": datetime.utcnow().isoformat()
    }


def increase_credit_limit(db: Session, user_id: str, new_limit: float) -> Dict[str, Any]:
    """
    Executes Credit Limit Increase (CLI) write-transaction for a cardmember.
    Stores previous limit, updates new limit, and returns structured payload.
    """
    user = get_user_by_id(db, user_id)
    previous_limit = user.credit_limit

    if new_limit <= previous_limit:
        raise ValueError(f"Requested credit limit (${new_limit}) must be greater than current limit (${previous_limit}).")

    user.credit_limit = new_limit
    db.commit()
    db.refresh(user)

    txn_id = f"TXN-CLI-{uuid.uuid4().hex[:8].upper()}"
    logger.info(f"Executed Credit Limit Increase: User={user.full_name}, OldLimit=${previous_limit}, NewLimit=${new_limit}, TXN={txn_id}")

    return {
        "success": True,
        "transaction_id": txn_id,
        "previous_limit": previous_limit,
        "new_limit": new_limit,
        "available_credit": user.credit_limit - user.current_balance,
        "timestamp": datetime.utcnow().isoformat()
    }


def block_card(db: Session, user_id: str, reason: str = "LOST_CARD") -> Dict[str, Any]:
    """
    Executes emergency card lock write-transaction.
    Flips card_status to BLOCKED, records timestamp, and returns confirmation payload.
    """
    user = get_user_by_id(db, user_id)
    user.card_status = "BLOCKED"
    db.commit()
    db.refresh(user)

    txn_id = f"TXN-BLOCK-{uuid.uuid4().hex[:8].upper()}"
    timestamp_str = datetime.utcnow().isoformat()
    logger.info(f"Executed Card Block: User={user.full_name}, Status=BLOCKED, Reason={reason}, TXN={txn_id}")

    return {
        "success": True,
        "transaction_id": txn_id,
        "card_status": "BLOCKED",
        "reason": reason,
        "timestamp": timestamp_str
    }
