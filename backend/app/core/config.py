"""Environment-driven configuration for the standalone CampusIQ 2.0 backend."""

from __future__ import annotations

import os
import secrets
import sys
from pathlib import Path
from typing import List

from dotenv import load_dotenv

# backend/app/core/config.py -> backend/ (BACKEND_DIR) -> CampusIQ/ (REPO_ROOT)
BACKEND_DIR = Path(__file__).resolve().parent.parent.parent
REPO_ROOT = BACKEND_DIR.parent

# Ensure the standalone ml/ package is importable when running inside backend/
if str(REPO_ROOT) not in sys.path and (REPO_ROOT / "ml").exists():
    sys.path.insert(0, str(REPO_ROOT))

# Load backend/.env first, falling back to optional repository-level .env
load_dotenv(BACKEND_DIR / ".env")
load_dotenv(REPO_ROOT / ".env", override=False)


def _normalize_database_url(url: str) -> str:
    """Normalize legacy Render/Heroku postgres:// URLs for SQLAlchemy 2.x."""
    if url.startswith("postgres://"):
        return url.replace("postgres://", "postgresql://", 1)
    return url


def _resolve_artifact_path(raw_path: str | None, default_rel: str) -> str:
    """Resolve an env path against CWD, backend/, or repository root."""
    if raw_path:
        p = Path(raw_path)
        if p.is_absolute():
            return str(p)
        if (BACKEND_DIR / p).exists():
            return str((BACKEND_DIR / p).resolve())
        return str((REPO_ROOT / p).resolve())
    return str((REPO_ROOT / default_rel).resolve())


class Settings:
    APP_NAME: str = os.getenv("APP_NAME", "CampusIQ 2.0 API")
    APP_ENV: str = os.getenv("APP_ENV", "development").strip().lower()
    IS_PRODUCTION: bool = os.getenv("APP_ENV", "development").strip().lower() == "production"

    SECRET_KEY: str = os.getenv("SECRET_KEY") or (
        secrets.token_urlsafe(48)
        if os.getenv("APP_ENV", "development").strip().lower() != "production"
        else ""
    )
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))

    DATABASE_URL: str = _normalize_database_url(
        os.getenv("DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'campusiq.db').as_posix()}")
    )

    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "").strip().rstrip("/")
    ALLOWED_ORIGINS_RAW: str = os.getenv("ALLOWED_ORIGINS", "").strip()

    MODEL_PATH: str = _resolve_artifact_path(
        os.getenv("MODEL_PATH"), "trained_models/salary_pipeline.joblib"
    )
    MODEL_METADATA_PATH: str = _resolve_artifact_path(
        os.getenv("MODEL_METADATA_PATH"), "trained_models/model_metadata.json"
    )
    DATASET_PATH: str = _resolve_artifact_path(
        os.getenv("DATASET_PATH"), "dataset/campus_placement_synthetic.csv"
    )

    # Optional LLM provider (never exposed to frontend)
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "").strip().lower()
    LLM_API_KEY: str = os.getenv("LLM_API_KEY", "").strip()
    LLM_MODEL: str = os.getenv("LLM_MODEL", "").strip()

    @property
    def allowed_origins(self) -> List[str]:
        origins: List[str] = []
        if self.FRONTEND_URL and self.FRONTEND_URL != "*":
            origins.append(self.FRONTEND_URL)
        if self.ALLOWED_ORIGINS_RAW:
            for item in self.ALLOWED_ORIGINS_RAW.split(","):
                cleaned = item.strip().rstrip("/")
                if cleaned and cleaned != "*" and cleaned not in origins:
                    origins.append(cleaned)
        if not origins and not self.IS_PRODUCTION:
            origins = [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:3000",
            ]
        return origins

    @property
    def llm_configured(self) -> bool:
        return bool(self.LLM_PROVIDER and self.LLM_API_KEY)


settings = Settings()
if not settings.SECRET_KEY:
    raise RuntimeError(
        "SECRET_KEY environment variable must be set when APP_ENV=production."
    )
