"""Authentication API router: register, login, current user."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.helpers import profile_to_response
from app.core.deps import get_current_user
from app.core.security import create_access_token, hash_password, verify_password
from app.database.session import get_db
from app.models.entities import StudentProfile, User
from app.schemas.schemas import (
    AuthResponse,
    LoginRequest,
    RegisterRequest,
    UserPublic,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    existing = db.query(User).filter(User.email == email_norm).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=email_norm,
        hashed_password=hash_password(payload.password),
    )
    db.add(user)
    db.flush()

    profile = StudentProfile(
        user_id=user.id,
        college_name=payload.college_name.strip(),
        degree=payload.degree.strip(),
        branch=payload.branch.strip(),
        graduation_year=payload.graduation_year,
    )
    db.add(profile)
    db.commit()
    db.refresh(user)
    db.refresh(profile)

    token = create_access_token(subject=str(user.id), extra_claims={"email": user.email})
    return AuthResponse(
        access_token=token,
        user=UserPublic.model_validate(user),
        profile=profile_to_response(user, profile),
    )


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email_norm).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    if not user.profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    else:
        profile = user.profile

    token = create_access_token(subject=str(user.id), extra_claims={"email": user.email})
    return AuthResponse(
        access_token=token,
        user=UserPublic.model_validate(user),
        profile=profile_to_response(user, profile),
    )


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return {
        "user": UserPublic.model_validate(current_user),
        "profile": profile_to_response(current_user, profile),
    }
