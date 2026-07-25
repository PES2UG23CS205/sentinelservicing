from typing import Dict, Any, Optional
from app.logger import logger


def evaluate_fee_waiver_policy(amount: float) -> Dict[str, Any]:
    """
    Evaluates Fee Waiver policy rules.
    - Amount <= $100.00 -> APPROVED (Auto-processed)
    - $100.00 < Amount <= $1,000.00 -> ESCALATE (Requires human override)
    - Amount > $1,000.00 -> REJECTED (Hard policy cap violation)
    """
    if amount <= 100.00:
        return {
            "decision": "APPROVED",
            "rule": "FEE_WAIVER_LIMIT",
            "reason": f"Fee waiver request of ${amount:,.2f} is within auto-approval threshold ($100.00).",
            "requires_escalation": False
        }
    elif amount <= 1000.00:
        return {
            "decision": "ESCALATE",
            "rule": "FEE_WAIVER_LIMIT",
            "reason": f"Fee waiver request of ${amount:,.2f} exceeds auto-approval threshold ($100.00). Requires human agent review.",
            "requires_escalation": True
        }
    else:
        return {
            "decision": "REJECTED",
            "rule": "MAX_FEE_WAIVER_CAP_EXCEEDED",
            "reason": f"Fee waiver request of ${amount:,.2f} exceeds enterprise fee waiver cap ($1,000.00). Request rejected under policy guardrails.",
            "requires_escalation": False
        }


def evaluate_credit_limit_policy(current_limit: float, requested_limit: float) -> Dict[str, Any]:
    """
    Evaluates Credit Limit Increase (CLI) policy rules.
    - Requested Limit <= Current Limit * 1.5 -> APPROVED
    - Current Limit * 1.5 < Requested Limit <= Current Limit * 2.0 -> ESCALATE
    - Requested Limit > Current Limit * 2.0 -> REJECTED
    """
    max_auto_limit = current_limit * 1.5
    hard_max_limit = current_limit * 2.0

    if requested_limit <= max_auto_limit:
        return {
            "decision": "APPROVED",
            "rule": "CLI_THRESHOLD_LIMIT",
            "reason": f"Requested limit (${requested_limit:,.2f}) is within maximum auto-approval threshold (${max_auto_limit:,.2f}).",
            "requires_escalation": False
        }
    elif requested_limit <= hard_max_limit:
        return {
            "decision": "ESCALATE",
            "rule": "CLI_THRESHOLD_LIMIT",
            "reason": f"Requested limit (${requested_limit:,.2f}) exceeds 150% auto-approval threshold (${max_auto_limit:,.2f}). Escalated for human credit specialist review.",
            "requires_escalation": True
        }
    else:
        return {
            "decision": "REJECTED",
            "rule": "HARD_CLI_LIMIT_REJECTED",
            "reason": f"Requested limit (${requested_limit:,.2f}) exceeds maximum allowable credit risk cap (${hard_max_limit:,.2f}). Request rejected under risk governance rules.",
            "requires_escalation": False
        }


def evaluate_card_block_policy() -> Dict[str, Any]:
    """
    Evaluates Emergency Card Lock policy rules.
    - Always APPROVED immediately for customer security.
    """
    return {
        "decision": "APPROVED",
        "rule": "CARD_SECURITY_LOCK",
        "reason": "Emergency card block approved immediately to secure cardmember account.",
        "requires_escalation": False
    }


def evaluate_policy(intent: str, request_data: Dict[str, Any], user_context: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Central Policy Engine Router.
    Deterministically evaluates incoming servicing requests against hard Amex business rules.
    """
    intent_clean = intent.upper().strip() if intent else ""
    user_ctx = user_context or {}

    logger.info(f"Evaluating Policy Engine for Intent='{intent_clean}', Payload={request_data}")

    if intent_clean in ["FEE_WAIVER", "WAIVE_FEE"]:
        amount = float(request_data.get("amount", 0.0))
        result = evaluate_fee_waiver_policy(amount)

    elif intent_clean in ["CREDIT_LIMIT_INCREASE", "INCREASE_LIMIT", "CLI"]:
        requested = float(request_data.get("requested_limit", 0.0))
        current = float(user_ctx.get("credit_limit", 25000.0))
        result = evaluate_credit_limit_policy(current_limit=current, requested_limit=requested)

    elif intent_clean in ["BLOCK_CARD", "LOCK_CARD", "LOST_CARD"]:
        result = evaluate_card_block_policy()

    else:
        result = {
            "decision": "REJECTED",
            "rule": "UNKNOWN_INTENT_POLICY",
            "reason": f"Servicing intent '{intent}' is unsupported by automatic policy evaluation rules.",
            "requires_escalation": False
        }

    logger.info(f"Policy Engine Decision: [{result['decision']}] Rule={result['rule']} Reason='{result['reason']}'")
    return result
