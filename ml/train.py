"""Train, cross-validate, compare, and persist CampusIQ 2.0 regression pipelines."""

from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split

from ml.evaluation import compute_regression_metrics, cross_validate_pipeline
from ml.feature_analysis import compute_raw_feature_importance, save_offline_analysis_plots
from ml.generate_dataset import generate_synthetic_dataset
from ml.preprocessing import build_model_pipeline, load_and_clean_dataset
from ml.schema import (
    ALLOWED_BRANCHES,
    DATASET_PROVENANCE,
    NUMERIC_FEATURES,
    RAW_FEATURES,
    TARGET_COLUMN,
)


def train_and_select_model(
    dataset_path: str = "dataset/campus_placement_synthetic.csv",
    model_output_path: str = "trained_models/salary_pipeline.joblib",
    metadata_output_path: str = "trained_models/model_metadata.json",
    reports_dir: str = "reports",
    is_synthetic: bool = True,
    seed: int = 42,
) -> Dict:
    """Run full leakage-free training workflow and persist best pipeline + metadata."""
    csv_file = Path(dataset_path)
    if not csv_file.exists():
        print(f"Dataset not found at {csv_file}. Generating synthetic demonstration dataset...")
        csv_file.parent.mkdir(parents=True, exist_ok=True)
        df_gen = generate_synthetic_dataset(n_samples=1200, seed=seed)
        df_gen.to_csv(csv_file, index=False)

    df, cleaning_report = load_and_clean_dataset(str(csv_file))
    X = df[RAW_FEATURES].copy()
    y = df[TARGET_COLUMN].astype(float).copy()

    # Stratify by binned package quantiles to preserve distribution across split
    bins = pd.qcut(y, q=min(5, len(y) // 10), labels=False, duplicates="drop")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=seed, stratify=bins
    )

    candidates = {
        "Linear Regression": (LinearRegression(), True),
        "Random Forest Regressor": (
            RandomForestRegressor(
                n_estimators=220,
                max_depth=14,
                min_samples_split=4,
                min_samples_leaf=2,
                random_state=seed,
                n_jobs=-1,
            ),
            False,
        ),
        "Gradient Boosting Regressor": (
            GradientBoostingRegressor(
                n_estimators=220,
                learning_rate=0.055,
                max_depth=4,
                subsample=0.85,
                min_samples_leaf=4,
                random_state=seed,
            ),
            False,
        ),
    }

    comparison: List[Dict] = []
    fitted_pipelines: Dict[str, object] = {}
    test_predictions: Dict[str, np.ndarray] = {}

    for name, (estimator, scale_num) in candidates.items():
        pipe = build_model_pipeline(estimator, scale_numeric=scale_num)
        cv_metrics = cross_validate_pipeline(pipe, X_train, y_train, cv_splits=5, seed=seed)
        pipe.fit(X_train, y_train)
        preds = pipe.predict(X_test)
        test_metrics = compute_regression_metrics(y_test.values, preds)

        fitted_pipelines[name] = pipe
        test_predictions[name] = preds
        comparison.append(
            {
                "model_name": name,
                "cv_metrics": cv_metrics,
                "test_metrics": test_metrics,
            }
        )
        print(
            f"[{name}] CV R2={cv_metrics['cv_r2_mean']:.4f} (±{cv_metrics['cv_r2_std']:.4f}) | "
            f"Test R2={test_metrics['r2']:.4f} | Test RMSE={test_metrics['rmse']:.4f} | Test MAE={test_metrics['mae']:.4f}"
        )

    # Select best model strictly by CV RMSE (lowest cross-validation error avoids test snooping)
    best_entry = min(comparison, key=lambda x: x["cv_metrics"]["cv_rmse_mean"])
    best_name = best_entry["model_name"]
    best_pipeline = fitted_pipelines[best_name]
    best_preds = test_predictions[best_name]
    for entry in comparison:
        entry["is_selected"] = entry["model_name"] == best_name

    # Compute permutation feature importance on held-out test set
    feature_importance = compute_raw_feature_importance(best_pipeline, X_test, y_test, seed=seed)

    # Build median reference profile for local prediction contribution explanations
    reference_profile: Dict[str, float | str] = {}
    for col in NUMERIC_FEATURES:
        reference_profile[col] = round(float(X_train[col].median()), 2)
    reference_profile["branch"] = str(X_train["branch"].mode().iloc[0])

    # Dataset stats summary (computed directly from cleaned dataset)
    dataset_stats = {
        "row_count": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "avg_package_lpa": round(float(y.mean()), 2),
        "median_package_lpa": round(float(y.median()), 2),
        "min_package_lpa": round(float(y.min()), 2),
        "max_package_lpa": round(float(y.max()), 2),
        "std_package_lpa": round(float(y.std()), 2),
        "branch_distribution": {b: int((df["branch"] == b).sum()) for b in ALLOWED_BRANCHES},
    }

    # Save offline Matplotlib/Seaborn charts
    saved_plots = save_offline_analysis_plots(
        df=df,
        comparison=comparison,
        feature_importance=feature_importance,
        y_test=y_test.values,
        y_pred=best_preds,
        best_model_name=best_name,
        reports_dir=Path(reports_dir),
    )

    model_version = f"v2.0-{datetime.now(timezone.utc).strftime('%Y%m%d')}"
    metadata = {
        "model_version": model_version,
        "selected_model": best_name,
        "selection_criterion": "Lowest 5-fold Cross-Validation RMSE on training split",
        "trained_at_utc": datetime.now(timezone.utc).isoformat(),
        "dataset_path": str(dataset_path),
        "is_synthetic_dataset": is_synthetic,
        "dataset_provenance": DATASET_PROVENANCE if is_synthetic else "User-supplied dataset",
        "cleaning_report": cleaning_report,
        "dataset_stats": dataset_stats,
        "raw_features": RAW_FEATURES,
        "reference_profile": reference_profile,
        "model_comparison": comparison,
        "selected_metrics": best_entry,
        "interval_method": "Approximate ±1.28 × held-out residual std (roughly 80% empirical band under normal errors; not a guaranteed offer range).",
        "residual_std_lpa": best_entry["test_metrics"]["residual_std"],
        "feature_importance": feature_importance,
        "offline_reports": saved_plots,
    }

    model_path = Path(model_output_path)
    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_pipeline, model_path)

    meta_path = Path(metadata_output_path)
    meta_path.parent.mkdir(parents=True, exist_ok=True)
    with meta_path.open("w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    print(f"\nSelected best model: {best_name} (CV RMSE={best_entry['cv_metrics']['cv_rmse_mean']:.4f} LPA)")
    print(f"Saved pipeline -> {model_path}")
    print(f"Saved metadata -> {meta_path}")
    print(f"Saved {len(saved_plots)} offline plots -> {reports_dir}/")
    return metadata


def main() -> None:
    parser = argparse.ArgumentParser(description="Train CampusIQ 2.0 salary prediction models.")
    parser.add_argument("--dataset", default="dataset/campus_placement_synthetic.csv")
    parser.add_argument("--model-out", default="trained_models/salary_pipeline.joblib")
    parser.add_argument("--meta-out", default="trained_models/model_metadata.json")
    parser.add_argument("--reports-dir", default="reports")
    parser.add_argument("--real-dataset", action="store_true", help="Flag if supplying a verified real dataset.")
    parser.add_argument("--seed", type=int, default=42)
    args = parser.parse_args()

    train_and_select_model(
        dataset_path=args.dataset,
        model_output_path=args.model_out,
        metadata_output_path=args.meta_out,
        reports_dir=args.reports_dir,
        is_synthetic=not args.real_dataset,
        seed=args.seed,
    )


if __name__ == "__main__":
    main()
