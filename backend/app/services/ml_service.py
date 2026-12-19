"""Singleton ML predictor loader with clear remediation error when artifact is absent."""

from __future__ import annotations

import threading
from typing import Optional

from fastapi import HTTPException, status

from app.core.config import settings
from ml.predict import SalaryPredictor

_lock = threading.Lock()
_predictor: Optional[SalaryPredictor] = None


def get_predictor() -> SalaryPredictor:
    global _predictor
    if _predictor is None:
        with _lock:
            if _predictor is None:
                _predictor = SalaryPredictor(
                    model_path=settings.MODEL_PATH,
                    metadata_path=settings.MODEL_METADATA_PATH,
                )
    return _predictor


def require_predictor() -> SalaryPredictor:
    """Return loaded predictor or raise a descriptive HTTP 503 for API handlers."""
    try:
        return get_predictor()
    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                f"{exc} Train the model from the repository root with "
                "`python -m ml.train` and verify MODEL_PATH."
            ),
        )


def reload_predictor() -> SalaryPredictor:
    global _predictor
    with _lock:
        _predictor = SalaryPredictor(
            model_path=settings.MODEL_PATH,
            metadata_path=settings.MODEL_METADATA_PATH,
        )
    return _predictor
