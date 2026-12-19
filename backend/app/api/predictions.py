"""Salary Prediction, History, Deletion, and PDF Report endpoints."""

from __future__ import annotations

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import Response
from sqlalchemy.orm import Session

from app.core.deps import get_current_user
from app.database.session import get_db
from app.models.entities import Prediction, PredictionHistory, StudentProfile, User
from app.schemas.schemas import (
    PredictionHistoryItem,
    PredictionResponse,
    PredictRequest,
)
from app.services.ml_service import require_predictor
from app.services.pdf_service import generate_prediction_pdf
from app.services.readiness_service import compute_readiness_analysis
from app.services.skills_service import analyze_skill_gaps
from ml.schema import RAW_FEATURES

router = APIRouter(tags=["Predictions"])

PREDICTION_DISCLAIMER = (
    "This prediction is an ML-generated educational estimate based on the "
    "selected model and dataset. It is NOT a guaranteed salary or job offer."
)


def _serialize_prediction(pred: Prediction, predictor) -> PredictionResponse:
    ds_stats = predictor.metadata.get("dataset_stats", {})
    dataset_avg = float(ds_stats.get("avg_package_lpa", 0.0))
    return PredictionResponse(
        id=pred.id,
        predicted_package_lpa=pred.predicted_package_lpa,
        monthly_equivalent_inr=pred.monthly_equivalent_inr,
        interval_low_lpa=pred.interval_low_lpa,
        interval_high_lpa=pred.interval_high_lpa,
        interval_method=predictor.metadata.get(
            "interval_method", "Approximate ±1.28 × held-out residual std."
        ),
        dataset_avg_lpa=dataset_avg,
        vs_dataset_avg_lpa=round(pred.predicted_package_lpa - dataset_avg, 2) if dataset_avg else 0.0,
        readiness_score=pred.readiness_score,
        model_name=pred.model_name,
        model_version=pred.model_version,
        model_metrics=predictor.metadata.get("selected_metrics", {}).get("test_metrics", {}),
        is_synthetic_dataset=pred.is_synthetic_dataset,
        input_features=pred.input_features,
        contributions=pred.contributions_json or [],
        recommendations=pred.recommendations_json or [],
        created_at=pred.created_at,
        disclaimer=PREDICTION_DISCLAIMER,
    )


@router.post("/predict", response_model=PredictionResponse, status_code=status.HTTP_201_CREATED)
def predict_salary(
    payload: PredictRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    features = {k: getattr(payload, k) for k in RAW_FEATURES}
    if int(features["internship_count"]) == 0:
        features["internship_duration_months"] = 0.0

    predictor = require_predictor()
    result = predictor.predict(features)
    readiness = compute_readiness_analysis(features)
    skills = analyze_skill_gaps(features)

    # Combine transparent rule-based recommendations
    recommendations: List[str] = []
    for item in sorted(skills["skills"], key=lambda s: s["gap"], reverse=True)[:3]:
        if item["gap"] > 0:
            recommendations.append(
                f"Prioritize {item['label']} (+{item['gap']:.0f} pts to benchmark): {item['suggested_project']}"
            )
    if int(features["internship_count"]) == 0:
        recommendations.append(
            "Pursue at least one industry internship, research assistantship, or substantial open-source contribution."
        )
    if int(features["projects_count"]) < 3:
        recommendations.append(
            "Build and deploy 2–3 end-to-end projects demonstrating clean architecture, testing, and documentation."
        )
    if not recommendations:
        recommendations = readiness["recommendations"]

    # Persist prediction & history
    pred = Prediction(
        user_id=current_user.id,
        input_features=features,
        predicted_package_lpa=result["predicted_package_lpa"],
        monthly_equivalent_inr=result["monthly_equivalent_inr"],
        interval_low_lpa=result["interval_low_lpa"],
        interval_high_lpa=result["interval_high_lpa"],
        readiness_score=readiness["overall_score"],
        model_name=result["model_name"],
        model_version=result["model_version"],
        is_synthetic_dataset=result["is_synthetic_dataset"],
        contributions_json=result["contributions"],
        recommendations_json=recommendations[:5],
    )
    db.add(pred)
    db.flush()

    student_name = (payload.full_name or current_user.full_name).strip()
    history_entry = PredictionHistory(
        user_id=current_user.id,
        prediction_id=pred.id,
        student_name=student_name,
        branch=features["branch"],
        cgpa=float(features["cgpa"]),
        predicted_package_lpa=result["predicted_package_lpa"],
        readiness_score=readiness["overall_score"],
        model_version=result["model_version"],
        label=(payload.label or "Standard Prediction").strip(),
    )
    db.add(history_entry)

    # Optionally sync entered details to student profile
    if payload.save_to_profile:
        profile = current_user.profile
        if profile is None:
            profile = StudentProfile(user_id=current_user.id)
            db.add(profile)
        for k, v in features.items():
            setattr(profile, k, v)
        if payload.college_name:
            profile.college_name = payload.college_name.strip()
        if payload.degree:
            profile.degree = payload.degree.strip()
        if payload.programming_languages is not None:
            profile.programming_languages = payload.programming_languages.strip()
        if payload.extracurricular_notes is not None:
            profile.extracurricular_notes = payload.extracurricular_notes.strip()

    db.commit()
    db.refresh(pred)
    return _serialize_prediction(pred, predictor)


@router.get("/predictions/history", response_model=List[PredictionHistoryItem])
def get_prediction_history(
    search: Optional[str] = Query(None),
    branch: Optional[str] = Query(None),
    sort: str = Query("newest", pattern="^(newest|oldest|highest|lowest)$"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    q = db.query(PredictionHistory).filter(PredictionHistory.user_id == current_user.id)
    if branch and branch != "All":
        q = q.filter(PredictionHistory.branch == branch)
    if search:
        term = f"%{search.strip()}%"
        q = q.filter(
            (PredictionHistory.student_name.ilike(term))
            | (PredictionHistory.label.ilike(term))
            | (PredictionHistory.branch.ilike(term))
        )

    if sort == "oldest":
        q = q.order_by(PredictionHistory.created_at.asc())
    elif sort == "highest":
        q = q.order_by(PredictionHistory.predicted_package_lpa.desc())
    elif sort == "lowest":
        q = q.order_by(PredictionHistory.predicted_package_lpa.asc())
    else:
        q = q.order_by(PredictionHistory.created_at.desc())

    return q.all()


@router.get("/predictions/{prediction_id}", response_model=PredictionResponse)
def get_prediction_detail(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pred = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
        .first()
    )
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found.")
    predictor = require_predictor()
    return _serialize_prediction(pred, predictor)


@router.delete("/predictions/{prediction_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prediction(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pred = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
        .first()
    )
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found.")
    db.delete(pred)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.get("/predictions/{prediction_id}/report")
def download_prediction_report(
    prediction_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    pred = (
        db.query(Prediction)
        .filter(Prediction.id == prediction_id, Prediction.user_id == current_user.id)
        .first()
    )
    if not pred:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Prediction not found.")

    predictor = require_predictor()
    pred_dict = _serialize_prediction(pred, predictor).model_dump()
    readiness = compute_readiness_analysis(pred.input_features)
    skills = analyze_skill_gaps(pred.input_features)
    profile = current_user.profile

    pdf_bytes = generate_prediction_pdf(
        student_name=current_user.full_name,
        email=current_user.email,
        college_name=profile.college_name if profile else "",
        degree=profile.degree if profile else "B.Tech",
        prediction_data=pred_dict,
        readiness_data=readiness,
        skills_data=skills,
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="CampusIQ_Report_{pred.id}.pdf"'
        },
    )
