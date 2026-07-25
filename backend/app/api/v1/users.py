from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud
from app.auth import require_roles, hash_password
from app.models import User
from app.logger import logger

router = APIRouter(prefix="/users", tags=["User Governance & RBAC Management"])


class UserCreateRequest(BaseModel):
    full_name: str = Field(..., description="Full name of the user")
    email: str = Field(..., description="Email address")
    password: str = Field(..., description="Password")
    role: str = Field("CUSTOMER", description="User Role: CUSTOMER, AGENT, SENIOR_AGENT, ADMIN")
    department: Optional[str] = Field("Servicing", description="Department name")


class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    role: Optional[str] = None
    department: Optional[str] = None
    status: Optional[str] = None


@router.get("", response_model=List[dict])
def list_users_endpoint(
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["ADMIN"]))
):
    """
    Returns a complete list of enterprise users. (Admin Only)
    """
    users = db.query(User).order_by(User.created_at.desc()).all()
    return [
        {
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "role": u.role,
            "department": u.department,
            "card_tier": u.card_tier,
            "status": u.status,
            "created_at": u.created_at.isoformat() if u.created_at else "",
        }
        for u in users
    ]


@router.post("", status_code=status.HTTP_201_CREATED)
def create_user_endpoint(
    payload: UserCreateRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["ADMIN"]))
):
    """
    Creates a new user account with assigned RBAC role. (Admin Only)
    """
    existing = crud.get_user_by_email(db, payload.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"User with email '{payload.email}' already exists.",
        )

    new_user = User(
        full_name=payload.full_name,
        email=payload.email.strip().lower(),
        password_hash=hash_password(payload.password),
        role=payload.role.upper(),
        department=payload.department or "Servicing",
        status="ACTIVE",
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    logger.info(f"Admin {admin_user.email} created new user {new_user.email} with role {new_user.role}")

    return {
        "id": new_user.id,
        "full_name": new_user.full_name,
        "email": new_user.email,
        "role": new_user.role,
        "department": new_user.department,
        "status": new_user.status,
    }


@router.put("/{user_id}")
def update_user_endpoint(
    user_id: str,
    payload: UserUpdateRequest,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles(["ADMIN"]))
):
    """
    Updates an existing user's role or status. (Admin Only)
    """
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if payload.full_name:
        user.full_name = payload.full_name
    if payload.role:
        user.role = payload.role.upper()
    if payload.department:
        user.department = payload.department
    if payload.status:
        user.status = payload.status.upper()

    db.commit()
    db.refresh(user)
    logger.info(f"Admin {admin_user.email} updated user {user.email} (Role: {user.role}, Status: {user.status})")

    return {
        "id": user.id,
        "full_name": user.full_name,
        "email": user.email,
        "role": user.role,
        "department": user.department,
        "status": user.status,
    }
