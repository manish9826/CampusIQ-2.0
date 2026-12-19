"""Student profile management and dashboard summary endpoints."""

from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.helpers import profile_to_features, profile_to_response
from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.entities import Prediction, Roadmap, StudentProfile, User
from app.schemas.schemas import StudentProfileResponse, StudentProfileUpdate
from app.services.ml_service import get_predictor
from app.services.readiness_service import compute_readiness_analysis
from app.services.skills_service import analyze_skill_gaps

router = APIRouter(tags=["Student"])


@router.get("/student/profile", response_model=StudentProfileResponse)
def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)
    return profile_to_response(current_user, profile)


@router.put("/student/profile", response_model=StudentProfileResponse)
def update_profile(
    payload: StudentProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = current_user.profile
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.flush()

    update_data = payload.model_dump(exclude_unset=True)
    if "full_name" in update_data and update_data["full_name"]:
        current_user.full_name = update_data.pop("full_name").strip()

    for field, value in update_data.items():
        if hasattr(profile, field):
            setattr(profile, field, value)

    if profile.internship_count == 0:
        profile.internship_duration_months = 0.0
    elif profile.internship_duration_months < 0:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Internship duration cannot be negative.",
        )

    db.commit()
    db.refresh(current_user)
    db.refresh(profile)
    return profile_to_response(current_user, profile)


@router.get("/dashboard/summary")
def dashboard_summary(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    profile = current_user.profile
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    features = profile_to_features(profile)
    readiness = compute_readiness_analysis(features)
    skills = analyze_skill_gaps(features)

    predictions = (
        db.query(Prediction)
        .filter(Prediction.user_id == current_user.id)
        .order_by(Prediction.created_at.desc())
        .all()
    )
    latest_prediction = predictions[0] if predictions else None
    predictor = get_predictor()
    ds_stats = predictor.metadata.get("dataset_stats", {})

    trend = [
        {
            "id": p.id,
            "date": p.created_at.strftime("%b %d"),
            "package_lpa": p.predicted_package_lpa,
            "readiness": p.readiness_score,
        }
        for p in reversed(predictions[:10])
    ]

    active_roadmap = (
        db.query(Roadmap)
        .filter(Roadmap.user_id == current_user.id, Roadmap.is_active.is_(True))
        .order_by(Roadmap.created_at.desc())
        .first()
    )
    roadmap_progress = 0
    if active_roadmap and active_roadmap.tasks:
        done = sum(1 for t in active_roadmap.tasks if t.is_completed)
        roadmap_progress = round((done / len(active_roadmap.tasks)) * 100)

    return {
        "latest_predicted_lpa": latest_prediction.predicted_package_lpa if latest_prediction else None,
        "latest_prediction_id": latest_prediction.id if latest_prediction else None,
        "dataset_avg_lpa": float(ds_stats.get("avg_package_lpa", 0.0)),
        "dataset_row_count": int(ds_stats.get("row_count", 0)),
        "is_synthetic_dataset": bool(predictor.metadata.get("is_synthetic_dataset", True)),
        "total_predictions": len(predictions),
        "readiness_score": readiness["overall_score"],
        "readiness_tier": readiness["tier"],
        "technical_skill_progress": skills["average_skill_score"],
        "roadmap_progress_pct": roadmap_progress,
        "model_name": predictor.metadata.get("selected_model", ""),
        "prediction_trend": trend,
        "skill_distribution": [
            {"skill": s["label"], "score": s["score"], "target": s["target"]}
            for s in skills["skills"]
        ],
        "recent_predictions": [
            {
                "id": p.id,
                "predicted_package_lpa": p.predicted_package_lpa,
                "readiness_score": p.readiness_score,
                "branch": p.input_features.get("branch", profile.branch),
                "cgpa": p.input_features.get("cgpa", profile.cgpa),
                "model_version": p.model_version,
                "created_at": p.created_at.isoformat(),
            }
            for p in predictions[:5]
        ],
        "recommended_actions": readiness["recommendations"],
    }
