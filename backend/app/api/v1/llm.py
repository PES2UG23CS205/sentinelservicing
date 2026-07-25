from typing import Dict, Any, Optional
from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from app.llm_service import llm_service

router = APIRouter(prefix="/llm", tags=["LLM Service Layer"])


class IntentExtractionRequest(BaseModel):
    user_prompt: str = Field(..., description="Raw cardmember text prompt")


class GenerateResponseRequest(BaseModel):
    intent: str = Field(..., description="Servicing intent e.g. FEE_WAIVER")
    policy_result: Dict[str, Any] = Field(..., description="Policy decision payload")
    tool_result: Optional[Dict[str, Any]] = Field(None, description="Tool execution payload")


@router.get("/health")
def llm_health_check():
    """
    Returns health status of configured LLM providers (Gemini & Groq).
    """
    return llm_service.health_check()


@router.post("/extract-intent")
def extract_intent_endpoint(payload: IntentExtractionRequest):
    """
    Extracts structured intent and parameter entities from user prompt.
    """
    try:
        return llm_service.extract_intent(payload.user_prompt)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/generate-response")
def generate_response_endpoint(payload: GenerateResponseRequest):
    """
    Generates conversational response for cardmember.
    """
    try:
        text = llm_service.generate_response(
            intent=payload.intent,
            policy_result=payload.policy_result,
            tool_result=payload.tool_result
        )
        return {"response": text}
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
