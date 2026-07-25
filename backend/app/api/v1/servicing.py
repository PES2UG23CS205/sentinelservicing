from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app import mock_services

router = APIRouter(prefix="/servicing", tags=["Servicing Operations"])


# Pydantic Schemas for Request Validation
class FeeWaiverRequest(BaseModel):
    user_id: Optional[str] = Field(None, description="Cardmember User ID (defaults to demo user)")
    amount: float = Field(..., gt=0, description="Fee waiver amount in USD")


class CreditLimitRequest(BaseModel):
    user_id: Optional[str] = Field(None, description="Cardmember User ID (defaults to demo user)")
    requested_limit: float = Field(..., gt=0, description="New requested credit limit in USD")


class CardBlockRequest(BaseModel):
    user_id: Optional[str] = Field(None, description="Cardmember User ID (defaults to demo user)")
    reason: str = Field("LOST_CARD", description="Reason for card block")


@router.get("/account")
def get_account(user_id: Optional[str] = None, db: Session = Depends(get_db)):
    """
    Retrieves current account summary for an American Express cardmember.
    """
    try:
        return mock_services.get_account_summary(db, user_id)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/waive-fee")
def waive_fee_endpoint(payload: FeeWaiverRequest, db: Session = Depends(get_db)):
    """
    Executes a fee reversal write transaction.
    """
    try:
        return mock_services.waive_fee(db, payload.user_id or "", payload.amount)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/increase-limit")
def increase_limit_endpoint(payload: CreditLimitRequest, db: Session = Depends(get_db)):
    """
    Executes a Credit Limit Increase (CLI) write transaction.
    """
    try:
        return mock_services.increase_credit_limit(db, payload.user_id or "", payload.requested_limit)
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.post("/block-card")
def block_card_endpoint(payload: CardBlockRequest, db: Session = Depends(get_db)):
    """
    Executes an emergency card lock write transaction.
    """
    try:
        return mock_services.block_card(db, payload.user_id or "", payload.reason)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
