"""Pytest suite for standalone CampusIQ 2.0 backend (`cd backend && pytest`)."""

from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = Path(__file__).resolve().parent.parent
REPO_ROOT = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

TEST_DB = BACKEND_DIR / "tests" / "test_campusiq.db"
os.environ["DATABASE_URL"] = f"sqlite:///{TEST_DB.as_posix()}"
os.environ["APP_ENV"] = "testing"
os.environ["SECRET_KEY"] = "test-secret-key-for-pytest-only-change-in-prod"
os.environ["FRONTEND_URL"] = "https://campusiq.example.com"

from app.database.migrations import run_migrations  # noqa: E402
from app.database.session import Base, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.core.config import settings  # noqa: E402
from ml.predict import SalaryPredictor  # noqa: E402
from ml.preprocessing import load_and_clean_dataset  # noqa: E402

SAMPLE_FEATURES = {
    "tenth_percentage": 88.0,
    "twelfth_percentage": 86.0,
    "cgpa": 8.45,
    "branch": "CSE",
    "graduation_year": 2026,
    "programming_score": 82.0,
    "dsa_score": 78.0,
    "db_score": 74.0,
    "web_dev_score": 79.0,
    "ai_ml_score": 72.0,
    "projects_count": 4,
    "certifications_count": 3,
    "internship_count": 2,
    "internship_duration_months": 6.0,
    "aptitude_score": 80.0,
    "communication_score": 78.0,
    "extracurricular_score": 70.0,
}


@pytest.fixture(scope="module")
def client():
    if TEST_DB.exists():
        TEST_DB.unlink()
    run_migrations()
    with TestClient(app) as c:
        yield c
    Base.metadata.drop_all(bind=engine)
    engine.dispose()
    if TEST_DB.exists():
        try:
            TEST_DB.unlink()
        except OSError:
            pass


@pytest.fixture(scope="module")
def auth_headers(client):
    resp = client.post(
        "/api/auth/register",
        json={
            "full_name": "Priya Verma",
            "email": "priya@example.com",
            "password": "StrongPassword123!",
            "college_name": "National Institute of Testing",
            "degree": "B.Tech",
            "branch": "CSE",
            "graduation_year": 2026,
        },
    )
    assert resp.status_code == 201, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_ml_dataset_and_pipeline_artifacts():
    df, report = load_and_clean_dataset(settings.DATASET_PATH)
    assert len(df) > 1000
    assert report["duplicates_removed"] >= 1
    assert Path(settings.MODEL_PATH).exists()
    assert Path(settings.MODEL_METADATA_PATH).exists()

    predictor = SalaryPredictor(settings.MODEL_PATH, settings.MODEL_METADATA_PATH)
    result = predictor.predict(SAMPLE_FEATURES)
    assert result["predicted_package_lpa"] > 2.0
    assert result["interval_low_lpa"] < result["predicted_package_lpa"] < result["interval_high_lpa"]
    assert len(result["contributions"]) >= 5


def test_health_and_cors_config(client):
    resp = client.get("/api/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["database"]["connected"] is True
    assert data["database"]["dialect"] == "sqlite"
    assert data["model_loaded"] is True
    assert "*" not in settings.allowed_origins
    assert "https://campusiq.example.com" in settings.allowed_origins


def test_auth_login_and_me(client, auth_headers):
    bad = client.post("/api/auth/login", json={"email": "priya@example.com", "password": "wrong"})
    assert bad.status_code == 401

    ok = client.post(
        "/api/auth/login",
        json={"email": "priya@example.com", "password": "StrongPassword123!"},
    )
    assert ok.status_code == 200
    assert "access_token" in ok.json()

    assert client.get("/api/auth/me").status_code == 401
    me = client.get("/api/auth/me", headers=auth_headers)
    assert me.status_code == 200
    assert me.json()["user"]["email"] == "priya@example.com"


def test_profile_update(client, auth_headers):
    resp = client.put(
        "/api/student/profile",
        headers=auth_headers,
        json={"cgpa": 8.7, "dsa_score": 81, "projects_count": 5},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["cgpa"] == 8.7
    assert data["dsa_score"] == 81


def test_prediction_validation_persistence_and_pdf(client, auth_headers):
    assert client.post("/api/predict", headers=auth_headers, json=dict(SAMPLE_FEATURES, cgpa=11.5)).status_code == 422
    assert (
        client.post(
            "/api/predict",
            headers=auth_headers,
            json=dict(SAMPLE_FEATURES, internship_count=0, internship_duration_months=4),
        ).status_code
        == 422
    )

    r_ok = client.post("/api/predict", headers=auth_headers, json=dict(SAMPLE_FEATURES, label="Baseline Test"))
    assert r_ok.status_code == 201, r_ok.text
    pred_id = r_ok.json()["id"]

    hist = client.get("/api/predictions/history", headers=auth_headers)
    assert hist.status_code == 200
    assert any(h["prediction_id"] == pred_id for h in hist.json())

    detail = client.get(f"/api/predictions/{pred_id}", headers=auth_headers)
    assert detail.status_code == 200

    pdf_resp = client.get(f"/api/predictions/{pred_id}/report", headers=auth_headers)
    assert pdf_resp.status_code == 200
    assert pdf_resp.headers["content-type"] == "application/pdf"
    assert pdf_resp.content.startswith(b"%PDF")

    summary = client.get("/api/dashboard/summary", headers=auth_headers)
    assert summary.status_code == 200
    assert summary.json()["total_predictions"] >= 1


def test_analytics_insights_and_model_endpoints(client):
    assert client.get("/api/analytics").status_code == 200
    assert client.get("/api/analytics?branch=CSE").status_code == 200
    assert client.get("/api/insights").status_code == 200
    assert client.get("/api/model/metrics").status_code == 200
    fi = client.get("/api/model/feature-importance")
    assert fi.status_code == 200
    assert len(fi.json()["features"]) >= 10


def test_skills_readiness_and_simulator(client, auth_headers):
    assert len(client.post("/api/skills/analyze", json=SAMPLE_FEATURES).json()["skills"]) == 7
    rd = client.post("/api/readiness/analyze", json=SAMPLE_FEATURES).json()
    assert 0 <= rd["overall_score"] <= 100

    mod = dict(SAMPLE_FEATURES, cgpa=9.4, dsa_score=95.0, internship_count=3, internship_duration_months=9.0)
    sim = client.post(
        "/api/simulator/predict",
        headers=auth_headers,
        json={"base_profile": SAMPLE_FEATURES, "modified_profile": mod},
    )
    assert sim.status_code == 200
    assert sim.json()["modified_package_lpa"] != sim.json()["base_package_lpa"]


def test_roadmap_and_assistant(client, auth_headers):
    gen = client.post("/api/roadmap/generate", headers=auth_headers, json={"target_role": "ML Engineer"})
    assert gen.status_code == 201
    roadmap = gen.json()["roadmap"]
    assert roadmap["total_tasks"] == 15

    upd = client.put(
        f"/api/roadmap/tasks/{roadmap['tasks'][0]['id']}",
        headers=auth_headers,
        json={"is_completed": True},
    )
    assert upd.status_code == 200
    assert upd.json()["roadmap"]["completed_tasks"] == 1

    chat = client.post("/api/assistant/chat", headers=auth_headers, json={"message": "Explain my predicted salary"})
    assert chat.status_code == 200
    assert chat.json()["mode"] == "demo_rule_based"


def test_delete_prediction(client, auth_headers):
    created = client.post("/api/predict", headers=auth_headers, json=SAMPLE_FEATURES)
    pid = created.json()["id"]
    assert client.delete(f"/api/predictions/{pid}", headers=auth_headers).status_code == 204
    assert client.get(f"/api/predictions/{pid}", headers=auth_headers).status_code == 404
