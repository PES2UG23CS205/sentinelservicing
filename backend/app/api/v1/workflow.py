from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from app.langgraph_workflow import process_servicing_workflow, process_agent_override
from app.auth import get_current_user
from app.models import User
from app.logger import logger

router = APIRouter(prefix="/workflow", tags=["LangGraph Workflow Engine"])


class WorkflowProcessRequest(BaseModel):
    user_prompt: str = Field(..., description="Raw cardmember servicing request text")
    user_id: Optional[str] = Field(None, description="Cardmember User ID (defaults to John Carter demo user)")


class OverrideProcessRequest(BaseModel):
    session_id: str = Field(..., description="Escalated Chat Session ID")
    intent: str = Field(..., description="Servicing intent to override e.g. FEE_WAIVER")
    entities: Dict[str, Any] = Field(default_factory=dict, description="Extracted parameter entities")
    user_id: Optional[str] = Field(None, description="Cardmember User ID")
    override_reason: Optional[str] = Field("Manual approval by senior support specialist", description="Reason for override")


@router.post("/process")
def process_workflow_endpoint(payload: WorkflowProcessRequest, current_user: Optional[User] = Depends(get_current_user)):
    """
    Executes the complete stateful LangGraph servicing workflow for a customer request.
    """
    if not payload.user_prompt or not payload.user_prompt.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User prompt cannot be empty.")

    try:
        user_id_to_use = payload.user_id
        if current_user and current_user.role == "CUSTOMER":
            user_id_to_use = current_user.id

        return process_servicing_workflow(
            user_prompt=payload.user_prompt,
            user_id=user_id_to_use
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/override")
def override_workflow_endpoint(payload: OverrideProcessRequest, current_user: Optional[User] = Depends(get_current_user)):
    """
    Executes a 1-Click Human Agent Override for an escalated servicing session.
    Verifies that caller has SENIOR_AGENT or ADMIN role permission.
    """
    if current_user and current_user.role not in ["SENIOR_AGENT", "ADMIN"]:
        logger.warning(f"Unauthorized override attempt by user {current_user.email} (Role: {current_user.role})")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Access denied. Senior Agent or Admin role required to execute manual overrides. Your role is: {current_user.role}."
        )

    try:
        return process_agent_override(
            session_id=payload.session_id,
            intent=payload.intent,
            entities=payload.entities,
            user_id=payload.user_id,
            override_reason=payload.override_reason or "Manual approval by senior agent"
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
