from typing import Dict, Any, Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from app import policy_engine

router = APIRouter(prefix="/policy", tags=["Policy Engine"])


class PolicyEvaluationRequest(BaseModel):
    intent: str = Field(..., description="Servicing intent (FEE_WAIVER, CREDIT_LIMIT_INCREASE, BLOCK_CARD)")
    request_data: Dict[str, Any] = Field(default_factory=dict, description="Extracted parameters e.g. {'amount': 39.0}")
    user_context: Optional[Dict[str, Any]] = Field(default_factory=dict, description="User state e.g. {'credit_limit': 25000.0}")


@router.post("/evaluate")
def evaluate_policy_endpoint(payload: PolicyEvaluationRequest):
    """
    Exposes deterministic business policy rules for manual testing and verification.
    """
    try:
        return policy_engine.evaluate_policy(
            intent=payload.intent,
            request_data=payload.request_data,
            user_context=payload.user_context
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
