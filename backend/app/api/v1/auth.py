from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud
from app.auth import verify_password, create_access_token, require_user
from app.models import User
from app.logger import logger

router = APIRouter(prefix="/auth", tags=["Authentication & Access Control"])


class LoginRequest(BaseModel):
    email: str = Field(..., description="Enterprise user email address")
    password: str = Field(..., description="User password")


class UserResponse(BaseModel):
    id: str
    full_name: str
    email: str
    role: str
    department: str
    card_tier: str
    credit_limit: float
    current_balance: float
    status: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


@router.post("/login", response_model=LoginResponse)
def login_endpoint(payload: LoginRequest, db: Session = Depends(get_db)):
    """
    Authenticates an enterprise user or cardmember using email and bcrypt password.
    Returns a signed JWT access token and user role profile upon successful authentication.
    """
    email_clean = payload.email.strip().lower()
    user = crud.get_user_by_email(db, email=email_clean)

    if not user:
        # Fallback check for demo convenience if trying default demo customer email
        if email_clean in ["john.carter@amex.com", "customer@sentinelservicing.ai"]:
            user = crud.seed_demo_user(db)
        else:
            logger.warning(f"Failed login attempt for non-existent user: {payload.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email address or password.",
            )

    if user.status != "ACTIVE":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is inactive or disabled. Contact administrator.",
        )

    # Verify password
    if not verify_password(payload.password, user.password_hash or ""):
        logger.warning(f"Invalid password provided for user: {payload.email}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email address or password.",
        )

    # Generate JWT Token
    token_payload = {
        "sub": user.id,
        "email": user.email,
        "role": user.role,
        "name": user.full_name,
    }
    access_token = create_access_token(data=token_payload)

    logger.info(f"Successful login for user '{user.email}' (Role: {user.role})")

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role,
            "department": user.department,
            "card_tier": user.card_tier,
            "credit_limit": user.credit_limit,
            "current_balance": user.current_balance,
            "status": user.status,
        },
    }


@router.post("/logout")
def logout_endpoint():
    """
    Logs out the current session.
    """
    return {"message": "Logged out successfully."}


@router.get("/me", response_model=UserResponse)
def get_current_user_profile(user: User = Depends(require_user)):
    """
    Returns authenticated profile details for the currently logged-in user.
    """
    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department": user.department,
        "card_tier": user.card_tier,
        "credit_limit": user.credit_limit,
        "current_balance": user.current_balance,
        "status": user.status,
    }
