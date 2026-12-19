"""Pydantic v2 request and response schemas for CampusIQ 2.0 APIs."""

from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator

from ml.schema import ALLOWED_BRANCHES


# ==============================================================================
# Auth
# ==============================================================================


class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    college_name: str = Field(..., min_length=2, max_length=180)
    degree: str = Field(default="B.Tech", min_length=2, max_length=80)
    branch: str = Field(default="CSE")
    graduation_year: int = Field(default=2026, ge=2020, le=2032)

    @field_validator("branch")
    @classmethod
    def validate_branch(cls, v: str) -> str:
        val = v.strip()
        if val not in ALLOWED_BRANCHES:
            raise ValueError(f"Branch must be one of: {', '.join(ALLOWED_BRANCHES)}")
        return val


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserPublic(BaseModel):
    id: int
    full_name: str
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic
    profile: "StudentProfileResponse"


# ==============================================================================
# Student Profile & Prediction Features
# ==============================================================================


class PlacementFeaturesInput(BaseModel):
    tenth_percentage: float = Field(..., ge=0.0, le=100.0)
    twelfth_percentage: float = Field(..., ge=0.0, le=100.0)
    cgpa: float = Field(..., ge=0.0, le=10.0)
    branch: str = Field(...)
    graduation_year: int = Field(..., ge=2020, le=2032)
    programming_score: float = Field(..., ge=0.0, le=100.0)
    dsa_score: float = Field(..., ge=0.0, le=100.0)
    db_score: float = Field(..., ge=0.0, le=100.0)
    web_dev_score: float = Field(..., ge=0.0, le=100.0)
    ai_ml_score: float = Field(..., ge=0.0, le=100.0)
    projects_count: int = Field(..., ge=0, le=25)
    certifications_count: int = Field(..., ge=0, le=25)
    internship_count: int = Field(..., ge=0, le=10)
    internship_duration_months: float = Field(..., ge=0.0, le=36.0)
    aptitude_score: float = Field(..., ge=0.0, le=100.0)
    communication_score: float = Field(..., ge=0.0, le=100.0)
    extracurricular_score: float = Field(..., ge=0.0, le=100.0)

    @field_validator("branch")
    @classmethod
    def validate_branch(cls, v: str) -> str:
        val = v.strip()
        if val not in ALLOWED_BRANCHES:
            raise ValueError(f"Branch must be one of: {', '.join(ALLOWED_BRANCHES)}")
        return val

    @model_validator(mode="after")
    def validate_internship_consistency(self):
        if self.internship_count == 0 and self.internship_duration_months > 0:
            raise ValueError("Internship duration must be 0 when internship count is 0.")
        return self


class StudentProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=120)
    college_name: Optional[str] = Field(None, min_length=2, max_length=180)
    degree: Optional[str] = Field(None, min_length=2, max_length=80)
    branch: Optional[str] = None
    graduation_year: Optional[int] = Field(None, ge=2020, le=2032)
    tenth_percentage: Optional[float] = Field(None, ge=0.0, le=100.0)
    twelfth_percentage: Optional[float] = Field(None, ge=0.0, le=100.0)
    cgpa: Optional[float] = Field(None, ge=0.0, le=10.0)
    programming_languages: Optional[str] = Field(None, max_length=255)
    programming_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    dsa_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    db_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    web_dev_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    ai_ml_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    projects_count: Optional[int] = Field(None, ge=0, le=25)
    certifications_count: Optional[int] = Field(None, ge=0, le=25)
    internship_count: Optional[int] = Field(None, ge=0, le=10)
    internship_duration_months: Optional[float] = Field(None, ge=0.0, le=36.0)
    aptitude_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    communication_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    extracurricular_score: Optional[float] = Field(None, ge=0.0, le=100.0)
    extracurricular_notes: Optional[str] = Field(None, max_length=300)
    target_role: Optional[str] = Field(None, max_length=100)
    email_notifications: Optional[bool] = None
    reduced_motion: Optional[bool] = None

    @field_validator("branch")
    @classmethod
    def validate_branch(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        val = v.strip()
        if val not in ALLOWED_BRANCHES:
            raise ValueError(f"Branch must be one of: {', '.join(ALLOWED_BRANCHES)}")
        return val


class StudentProfileResponse(BaseModel):
    id: int
    user_id: int
    full_name: str
    email: str
    college_name: str
    degree: str
    branch: str
    graduation_year: int
    tenth_percentage: float
    twelfth_percentage: float
    cgpa: float
    programming_languages: str
    programming_score: float
    dsa_score: float
    db_score: float
    web_dev_score: float
    ai_ml_score: float
    projects_count: int
    certifications_count: int
    internship_count: int
    internship_duration_months: float
    aptitude_score: float
    communication_score: float
    extracurricular_score: float
    extracurricular_notes: str
    target_role: str
    email_notifications: bool
    reduced_motion: bool
    updated_at: datetime


# ==============================================================================
# Prediction
# ==============================================================================


class PredictRequest(PlacementFeaturesInput):
    full_name: Optional[str] = Field(None, max_length=120)
    college_name: Optional[str] = Field(None, max_length=180)
    degree: Optional[str] = Field(None, max_length=80)
    programming_languages: Optional[str] = Field(None, max_length=255)
    extracurricular_notes: Optional[str] = Field(None, max_length=300)
    label: Optional[str] = Field(default="Standard Prediction", max_length=120)
    save_to_profile: bool = True


class PredictionContribution(BaseModel):
    feature: str
    label: str
    value: Any
    baseline: Any
    impact_lpa: float


class PredictionResponse(BaseModel):
    id: int
    predicted_package_lpa: float
    monthly_equivalent_inr: int
    interval_low_lpa: float
    interval_high_lpa: float
    interval_method: str
    dataset_avg_lpa: float
    vs_dataset_avg_lpa: float
    readiness_score: float
    model_name: str
    model_version: str
    model_metrics: Dict[str, float]
    is_synthetic_dataset: bool
    input_features: Dict[str, Any]
    contributions: List[PredictionContribution]
    recommendations: List[str]
    created_at: datetime
    disclaimer: str


class PredictionHistoryItem(BaseModel):
    id: int
    prediction_id: int
    student_name: str
    branch: str
    cgpa: float
    predicted_package_lpa: float
    readiness_score: float
    model_version: str
    label: str
    created_at: datetime


# ==============================================================================
# Simulator
# ==============================================================================


class SimulatorRequest(BaseModel):
    base_profile: PlacementFeaturesInput
    modified_profile: PlacementFeaturesInput


# ==============================================================================
# Roadmap
# ==============================================================================


class RoadmapGenerateRequest(BaseModel):
    target_role: Optional[str] = Field(None, max_length=100)
    features: Optional[PlacementFeaturesInput] = None


class RoadmapTaskUpdate(BaseModel):
    is_completed: bool


# ==============================================================================
# Assistant
# ==============================================================================


class AssistantChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1200)
    latest_prediction_id: Optional[int] = None


# ==============================================================================
# Contact
# ==============================================================================


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    subject: str = Field(..., min_length=3, max_length=160)
    message: str = Field(..., min_length=10, max_length=2000)


AuthResponse.model_rebuild()
