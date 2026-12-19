"""Shared helpers to serialize StudentProfile and extract ML feature dicts."""

from __future__ import annotations

from typing import Dict

from app.models.entities import StudentProfile, User
from app.schemas.schemas import StudentProfileResponse
from ml.schema import RAW_FEATURES


def profile_to_response(user: User, profile: StudentProfile) -> StudentProfileResponse:
    return StudentProfileResponse(
        id=profile.id,
        user_id=user.id,
        full_name=user.full_name,
        email=user.email,
        college_name=profile.college_name,
        degree=profile.degree,
        branch=profile.branch,
        graduation_year=profile.graduation_year,
        tenth_percentage=profile.tenth_percentage,
        twelfth_percentage=profile.twelfth_percentage,
        cgpa=profile.cgpa,
        programming_languages=profile.programming_languages,
        programming_score=profile.programming_score,
        dsa_score=profile.dsa_score,
        db_score=profile.db_score,
        web_dev_score=profile.web_dev_score,
        ai_ml_score=profile.ai_ml_score,
        projects_count=profile.projects_count,
        certifications_count=profile.certifications_count,
        internship_count=profile.internship_count,
        internship_duration_months=profile.internship_duration_months,
        aptitude_score=profile.aptitude_score,
        communication_score=profile.communication_score,
        extracurricular_score=profile.extracurricular_score,
        extracurricular_notes=profile.extracurricular_notes,
        target_role=profile.target_role,
        email_notifications=profile.email_notifications,
        reduced_motion=profile.reduced_motion,
        updated_at=profile.updated_at,
    )


def profile_to_features(profile: StudentProfile) -> Dict:
    data = {key: getattr(profile, key) for key in RAW_FEATURES}
    if int(data["internship_count"]) == 0:
        data["internship_duration_months"] = 0.0
    return data
