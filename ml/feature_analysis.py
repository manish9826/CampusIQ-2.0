"""Feature importance extraction and offline Matplotlib/Seaborn analysis plots."""

from __future__ import annotations

from pathlib import Path
from typing import Dict, List

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.inspection import permutation_importance

from ml.schema import FEATURE_LABELS, RAW_FEATURES, TARGET_COLUMN


def compute_raw_feature_importance(
    pipeline, X_test: pd.DataFrame, y_test: pd.Series, seed: int = 42
) -> List[Dict[str, float | str]]:
    """Compute model-agnostic permutation importance mapped directly to raw input features."""
    result = permutation_importance(
        pipeline,
        X_test[RAW_FEATURES],
        y_test,
        n_repeats=10,
        random_state=seed,
        scoring="r2",
        n_jobs=-1,
    )
    means = np.maximum(result.importances_mean, 0.0)
    total = float(np.sum(means))
    items = []
    for idx, feature in enumerate(RAW_FEATURES):
        raw_val = float(result.importances_mean[idx])
        norm = float(means[idx] / total) if total > 0 else 0.0
        items.append(
            {
                "feature": feature,
                "label": FEATURE_LABELS.get(feature, feature),
                "importance": round(norm, 4),
                "raw_r2_drop": round(raw_val, 4),
                "std": round(float(result.importances_std[idx]), 4),
            }
        )
    items.sort(key=lambda x: x["importance"], reverse=True)
    return items


def save_offline_analysis_plots(
    df: pd.DataFrame,
    comparison: List[Dict],
    feature_importance: List[Dict],
    y_test: np.ndarray,
    y_pred: np.ndarray,
    best_model_name: str,
    reports_dir: Path,
) -> List[str]:
    """Generate publication-quality offline analysis charts using Matplotlib & Seaborn."""
    reports_dir.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="darkgrid")
    plt.rcParams.update(
        {
            "figure.facecolor": "#090D0B",
            "axes.facecolor": "#101813",
            "axes.edgecolor": "#1E3A2F",
            "axes.labelcolor": "#F2F5F1",
            "xtick.color": "#89958F",
            "ytick.color": "#89958F",
            "text.color": "#F2F5F1",
            "grid.color": "#1E3A2F",
            "grid.alpha": 0.45,
        }
    )

    saved: List[str] = []

    # 1. Salary Distribution
    fig, ax = plt.subplots(figsize=(9, 5))
    sns.histplot(df[TARGET_COLUMN], kde=True, color="#00C897", edgecolor="#090D0B", ax=ax, bins=30)
    ax.set_title("Synthetic Dataset — Package Distribution (INR LPA)", color="#F2F5F1", fontsize=13, pad=12)
    ax.set_xlabel("Annual Package (INR LPA)")
    ax.set_ylabel("Student Count")
    p = reports_dir / "salary_distribution.png"
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    saved.append(str(p))

    # 2. Model Comparison (RMSE & R2)
    names = [m["model_name"] for m in comparison]
    rmses = [m["test_metrics"]["rmse"] for m in comparison]
    r2s = [m["test_metrics"]["r2"] for m in comparison]
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.5))
    sns.barplot(x=names, y=rmses, hue=names, palette=["#123B2C", "#00C897", "#D6B779"], legend=False, ax=axes[0])
    axes[0].set_title("Test RMSE (Lower is Better)")
    axes[0].set_ylabel("RMSE (LPA)")
    axes[0].tick_params(axis="x", rotation=15)

    sns.barplot(x=names, y=r2s, hue=names, palette=["#123B2C", "#00C897", "#D6B779"], legend=False, ax=axes[1])
    axes[1].set_title("Test R² Score (Higher is Better)")
    axes[1].set_ylabel("R²")
    axes[1].set_ylim(0, 1.05)
    axes[1].tick_params(axis="x", rotation=15)
    fig.suptitle("CampusIQ 2.0 — Model Comparison (Synthetic Demo Data)", fontsize=13, y=1.02)
    p = reports_dir / "model_comparison.png"
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    saved.append(str(p))

    # 3. Feature Importance (Top 12)
    top_fi = feature_importance[:12][::-1]
    fig, ax = plt.subplots(figsize=(9, 5.5))
    ax.barh([x["label"] for x in top_fi], [x["importance"] for x in top_fi], color="#00C897")
    ax.set_title(f"Permutation Feature Importance — {best_model_name}", fontsize=13, pad=12)
    ax.set_xlabel("Normalized Importance (Share of R² Drop)")
    p = reports_dir / "feature_importance.png"
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    saved.append(str(p))

    # 4. Actual vs Predicted & Residuals
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.8))
    axes[0].scatter(y_test, y_pred, alpha=0.55, color="#00C897", edgecolors="none", s=24)
    lo = min(float(np.min(y_test)), float(np.min(y_pred)))
    hi = max(float(np.max(y_test)), float(np.max(y_pred)))
    axes[0].plot([lo, hi], [lo, hi], color="#D6B779", linestyle="--", linewidth=1.8)
    axes[0].set_title(f"Actual vs Predicted ({best_model_name})")
    axes[0].set_xlabel("Actual Package (LPA)")
    axes[0].set_ylabel("Predicted Package (LPA)")

    residuals = np.asarray(y_test) - np.asarray(y_pred)
    sns.histplot(residuals, kde=True, color="#D6B779", ax=axes[1], bins=25)
    axes[1].axvline(0, color="#00C897", linestyle="--", linewidth=1.5)
    axes[1].set_title("Test Residual Distribution")
    axes[1].set_xlabel("Residual (Actual - Predicted LPA)")
    p = reports_dir / "residuals_analysis.png"
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    saved.append(str(p))

    # 5. Correlation Heatmap
    num_cols = [
        "cgpa",
        "tenth_percentage",
        "twelfth_percentage",
        "programming_score",
        "dsa_score",
        "db_score",
        "web_dev_score",
        "ai_ml_score",
        "projects_count",
        "internship_count",
        "aptitude_score",
        "communication_score",
        TARGET_COLUMN,
    ]
    corr = df[num_cols].corr()
    fig, ax = plt.subplots(figsize=(10, 8))
    sns.heatmap(
        corr,
        annot=True,
        fmt=".2f",
        cmap=sns.diverging_palette(155, 42, s=80, l=45, as_cmap=True),
        center=0,
        linewidths=0.5,
        linecolor="#090D0B",
        ax=ax,
        annot_kws={"size": 7.5},
    )
    ax.set_title("Feature Correlation Matrix (Synthetic Demo Data)", fontsize=13, pad=12)
    p = reports_dir / "correlation_heatmap.png"
    fig.savefig(p, dpi=150, bbox_inches="tight")
    plt.close(fig)
    saved.append(str(p))

    return saved
