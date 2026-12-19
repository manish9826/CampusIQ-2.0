"""Analytics, Model Metrics, Feature Importance, Insights, Simulator, Skills, Readiness, Roadmap, Assistant, Contact & Health routers."""

from __future__ import annotations

from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.api.helpers import profile_to_features
from app.core.config import settings
from app.core.deps import get_current_user
from app.database.session import check_database_health, get_db
from app.models.entities import Prediction, Roadmap, RoadmapTask, StudentProfile, User
from app.schemas.schemas import (
    AssistantChatRequest,
    ContactRequest,
    PlacementFeaturesInput,
    RoadmapGenerateRequest,
    RoadmapTaskUpdate,
    SimulatorRequest,
)
from app.services.analytics_service import get_dataset_analytics, get_industry_insights
from app.services.assistant_service import generate_assistant_reply
from app.services.ml_service import get_predictor, require_predictor
from app.services.readiness_service import compute_readiness_analysis
from app.services.roadmap_service import build_roadmap_blueprint
from app.services.skills_service import analyze_skill_gaps

router = APIRouter(tags=["Intelligence"])


# ==============================================================================
# System Health
# ==============================================================================


@router.get("/health")
def health_check():
    db_status = check_database_health()
    model_ready = False
    selected_model = None
    model_version = None
    model_error = None
    try:
        pred = get_predictor()
        model_ready = pred.pipeline is not None
        selected_model = pred.metadata.get("selected_model")
        model_version = pred.metadata.get("model_version")
    except Exception as exc:
        model_ready = False
        model_error = (
            f"Model unavailable ({exc}). Run `python -m ml.train` from the repo root "
            "and verify MODEL_PATH."
        )

    overall_ok = db_status["connected"] and model_ready
    return {
        "status": "ok" if overall_ok else "degraded",
        "app": settings.APP_NAME,
        "environment": settings.APP_ENV,
        "database": db_status,
        "model_loaded": model_ready,
        "selected_model": selected_model,
        "model_version": model_version,
        "model_error": model_error,
        "cors_origins_count": len(settings.allowed_origins),
        "assistant_mode": "llm" if settings.llm_configured else "demo_rule_based",
    }


# ==============================================================================
# Analytics & ML Model Info
# ==============================================================================


@router.get("/analytics")
def analytics(branch: Optional[str] = Query(None)):
    return get_dataset_analytics(branch_filter=branch)


@router.get("/insights")
def insights():
    return get_industry_insights()


@router.get("/model/metrics")
def model_metrics():
    predictor = require_predictor()
    meta = predictor.metadata
    return {
        "model_version": meta.get("model_version"),
        "selected_model": meta.get("selected_model"),
        "selection_criterion": meta.get("selection_criterion"),
        "trained_at_utc": meta.get("trained_at_utc"),
        "is_synthetic_dataset": meta.get("is_synthetic_dataset", True),
        "dataset_provenance": meta.get("dataset_provenance"),
        "dataset_stats": meta.get("dataset_stats"),
        "cleaning_report": meta.get("cleaning_report"),
        "model_comparison": meta.get("model_comparison", []),
        "selected_metrics": meta.get("selected_metrics", {}),
        "interval_method": meta.get("interval_method"),
    }


@router.get("/model/feature-importance")
def model_feature_importance():
    predictor = require_predictor()
    return {
        "selected_model": predictor.metadata.get("selected_model"),
        "method": "Permutation Importance (share of R² drop on held-out test set)",
        "is_synthetic_dataset": predictor.metadata.get("is_synthetic_dataset", True),
        "features": predictor.metadata.get("feature_importance", []),
    }


# ==============================================================================
# Skills & Readiness Analyzers
# ==============================================================================


@router.post("/skills/analyze")
def analyze_skills(payload: PlacementFeaturesInput):
    return analyze_skill_gaps(payload.model_dump())


@router.post("/readiness/analyze")
def analyze_readiness(payload: PlacementFeaturesInput):
    return compute_readiness_analysis(payload.model_dump())


# ==============================================================================
# What-If Salary Simulator
# ==============================================================================


@router.post("/simulator/predict")
def simulate_salary(payload: SimulatorRequest, current_user: User = Depends(get_current_user)):
    predictor = require_predictor()
    base_data = payload.base_profile.model_dump()
    mod_data = payload.modified_profile.model_dump()

    base_lpa = predictor.predict_raw(base_data)
    mod_lpa = predictor.predict_raw(mod_data)
    base_readiness = compute_readiness_analysis(base_data)["overall_score"]
    mod_readiness = compute_readiness_analysis(mod_data)["overall_score"]

    delta_lpa = round(mod_lpa - base_lpa, 2)
    pct_change = round((delta_lpa / base_lpa) * 100.0, 1) if base_lpa else 0.0

    changed_features = []
    for key in base_data:
        if base_data[key] != mod_data[key]:
            changed_features.append(
                {
                    "feature": key,
                    "from_value": base_data[key],
                    "to_value": mod_data[key],
                }
            )

    return {
        "base_package_lpa": base_lpa,
        "modified_package_lpa": mod_lpa,
        "delta_lpa": delta_lpa,
        "percent_change": pct_change,
        "base_readiness": base_readiness,
        "modified_readiness": mod_readiness,
        "delta_readiness": round(mod_readiness - base_readiness, 1),
        "changed_features": changed_features,
        "model_name": predictor.metadata.get("selected_model"),
        "is_synthetic_dataset": bool(predictor.metadata.get("is_synthetic_dataset", True)),
        "disclaimer": (
            "Hypothetical estimate computed by the trained ML pipeline. "
            "Improving any single feature does not guarantee a higher real-world salary offer."
        ),
    }


# ==============================================================================
# Career Roadmap (persisted in SQLite/PostgreSQL)
# ==============================================================================


def _serialize_roadmap(roadmap: Roadmap) -> dict:
    tasks = sorted(roadmap.tasks, key=lambda t: (t.phase_days, t.week_number, t.id))
    total = len(tasks)
    completed = sum(1 for t in tasks if t.is_completed)
    pct = round((completed / total) * 100, 1) if total else 0.0

    by_phase = {}
    for phase in (30, 60, 90):
        pt = [t for t in tasks if t.phase_days == phase]
        pdone = sum(1 for t in pt if t.is_completed)
        by_phase[str(phase)] = {
            "total": len(pt),
            "completed": pdone,
            "percent": round((pdone / len(pt)) * 100, 1) if pt else 0.0,
        }

    return {
        "id": roadmap.id,
        "title": roadmap.title,
        "target_role": roadmap.target_role,
        "focus_areas": roadmap.focus_areas_json or [],
        "summary": roadmap.summary,
        "completion_pct": pct,
        "completed_tasks": completed,
        "total_tasks": total,
        "phase_stats": by_phase,
        "created_at": roadmap.created_at.isoformat(),
        "tasks": [
            {
                "id": t.id,
                "phase_days": t.phase_days,
                "week_number": t.week_number,
                "category": t.category,
                "title": t.title,
                "description": t.description,
                "priority": t.priority,
                "due_date": t.due_date,
                "is_completed": t.is_completed,
            }
            for t in tasks
        ],
    }


@router.get("/roadmap")
def get_active_roadmap(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    roadmap = (
        db.query(Roadmap)
        .filter(Roadmap.user_id == current_user.id, Roadmap.is_active.is_(True))
        .order_by(Roadmap.created_at.desc())
        .first()
    )
    if not roadmap:
        return {"roadmap": None}
    return {"roadmap": _serialize_roadmap(roadmap)}


@router.post("/roadmap/generate", status_code=status.HTTP_201_CREATED)
def generate_roadmap(
    payload: RoadmapGenerateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = current_user.profile
    if profile is None:
        profile = StudentProfile(user_id=current_user.id)
        db.add(profile)
        db.commit()
        db.refresh(profile)

    features = payload.features.model_dump() if payload.features else profile_to_features(profile)
    target_role = (payload.target_role or profile.target_role or "Software Development Engineer").strip()
    blueprint = build_roadmap_blueprint(features, target_role)

    # Mark previous roadmaps inactive
    db.query(Roadmap).filter(Roadmap.user_id == current_user.id, Roadmap.is_active.is_(True)).update(
        {"is_active": False}
    )

    roadmap = Roadmap(
        user_id=current_user.id,
        title=blueprint["title"],
        target_role=target_role,
        focus_areas_json=blueprint["focus_areas"],
        summary=blueprint["summary"],
        is_active=True,
    )
    db.add(roadmap)
    db.flush()

    for t in blueprint["tasks"]:
        db.add(
            RoadmapTask(
                roadmap_id=roadmap.id,
                phase_days=t["phase_days"],
                week_number=t["week_number"],
                category=t["category"],
                title=t["title"],
                description=t["description"],
                priority=t["priority"],
                due_date=t["due_date"],
                is_completed=False,
            )
        )

    db.commit()
    db.refresh(roadmap)
    return {"roadmap": _serialize_roadmap(roadmap)}


@router.put("/roadmap/tasks/{task_id}")
def update_roadmap_task(
    task_id: int,
    payload: RoadmapTaskUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = (
        db.query(RoadmapTask)
        .join(Roadmap, Roadmap.id == RoadmapTask.roadmap_id)
        .filter(RoadmapTask.id == task_id, Roadmap.user_id == current_user.id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Roadmap task not found.")

    task.is_completed = payload.is_completed
    db.commit()
    roadmap = db.query(Roadmap).filter(Roadmap.id == task.roadmap_id).first()
    return {"roadmap": _serialize_roadmap(roadmap)}


# ==============================================================================
# AI Placement Assistant
# ==============================================================================


@router.post("/assistant/chat")
async def assistant_chat(
    payload: AssistantChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    profile = current_user.profile
    features = profile_to_features(profile) if profile else {}

    pred_obj = None
    if payload.latest_prediction_id:
        pred_obj = (
            db.query(Prediction)
            .filter(Prediction.id == payload.latest_prediction_id, Prediction.user_id == current_user.id)
            .first()
        )
    else:
        pred_obj = (
            db.query(Prediction)
            .filter(Prediction.user_id == current_user.id)
            .order_by(Prediction.created_at.desc())
            .first()
        )

    latest_pred = None
    if pred_obj:
        latest_pred = {
            "predicted_package_lpa": pred_obj.predicted_package_lpa,
            "interval_low_lpa": pred_obj.interval_low_lpa,
            "interval_high_lpa": pred_obj.interval_high_lpa,
            "model_name": pred_obj.model_name,
            "contributions": pred_obj.contributions_json or [],
        }

    return await generate_assistant_reply(payload.message, features, latest_pred)


# ==============================================================================
# Contact Form (validated acknowledgement)
# ==============================================================================


@router.post("/contact")
def submit_contact(payload: ContactRequest):
    return {
        "status": "received",
        "message": (
            f"Thank you, {payload.name}. Your inquiry ('{payload.subject}') has been validated. "
            "Note: Email delivery is not configured in local development mode."
        ),
    }
