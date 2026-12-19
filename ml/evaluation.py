"""Regression evaluation metrics for CampusIQ 2.0 ML pipeline."""

from __future__ import annotations

from typing import Dict

import numpy as np
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import KFold, cross_validate


def compute_regression_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> Dict[str, float]:
    """Compute MAE, MSE, RMSE, R2, and residual standard deviation."""
    y_true = np.asarray(y_true, dtype=float)
    y_pred = np.asarray(y_pred, dtype=float)
    mse = float(mean_squared_error(y_true, y_pred))
    residuals = y_true - y_pred
    return {
        "mae": round(float(mean_absolute_error(y_true, y_pred)), 4),
        "mse": round(mse, 4),
        "rmse": round(float(np.sqrt(mse)), 4),
        "r2": round(float(r2_score(y_true, y_pred)), 4),
        "residual_std": round(float(np.std(residuals, ddof=1)), 4) if len(residuals) > 1 else 0.0,
    }


def cross_validate_pipeline(pipeline, X, y, cv_splits: int = 5, seed: int = 42) -> Dict[str, float]:
    """Perform K-fold cross-validation returning mean/std R2, RMSE, and MAE."""
    kf = KFold(n_splits=cv_splits, shuffle=True, random_state=seed)
    scores = cross_validate(
        pipeline,
        X,
        y,
        cv=kf,
        scoring={
            "r2": "r2",
            "neg_mae": "neg_mean_absolute_error",
            "neg_rmse": "neg_root_mean_squared_error",
        },
        n_jobs=-1,
        return_train_score=False,
    )
    return {
        "cv_r2_mean": round(float(np.mean(scores["test_r2"])), 4),
        "cv_r2_std": round(float(np.std(scores["test_r2"])), 4),
        "cv_mae_mean": round(float(-np.mean(scores["test_neg_mae"])), 4),
        "cv_rmse_mean": round(float(-np.mean(scores["test_neg_rmse"])), 4),
    }
