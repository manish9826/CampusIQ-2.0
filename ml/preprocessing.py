"""Data cleaning, validation, feature engineering, and preprocessing pipeline."""

from __future__ import annotations

from typing import Tuple

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from ml.schema import (
    ALLOWED_BRANCHES,
    CATEGORICAL_FEATURES,
    ENGINEERED_FEATURES,
    NUMERIC_FEATURE_BOUNDS,
    NUMERIC_FEATURES,
    RAW_FEATURES,
    TARGET_COLUMN,
)


class PlacementFeatureEngineer(BaseEstimator, TransformerMixin):
    """Add domain-meaningful composite features without target leakage.

    Implemented as a stateless sklearn transformer so it can be persisted
    inside the exact joblib Pipeline alongside preprocessing and the model.
    """

    def fit(self, X: pd.DataFrame, y=None):
        self.feature_names_in_ = list(X.columns) if hasattr(X, "columns") else RAW_FEATURES
        return self

    def transform(self, X: pd.DataFrame) -> pd.DataFrame:
        df = X.copy() if isinstance(X, pd.DataFrame) else pd.DataFrame(X, columns=RAW_FEATURES)

        # Ensure numeric columns are numeric
        for col in NUMERIC_FEATURES:
            df[col] = pd.to_numeric(df[col], errors="coerce")

        # Consistent domain rule: zero internships implies zero duration
        zero_intern = df["internship_count"].fillna(0) == 0
        df.loc[zero_intern, "internship_duration_months"] = 0.0

        # Composite features (using safe fillna only inside formula if raw missing passes before imputer)
        cgpa_pct = df["cgpa"].fillna(0.0) * 10.0
        tenth = df["tenth_percentage"].fillna(cgpa_pct)
        twelfth = df["twelfth_percentage"].fillna(cgpa_pct)
        df["academic_composite"] = 0.60 * cgpa_pct + 0.22 * twelfth + 0.18 * tenth

        df["tech_skill_index"] = (
            0.28 * df["programming_score"].fillna(0.0)
            + 0.32 * df["dsa_score"].fillna(0.0)
            + 0.14 * df["db_score"].fillna(0.0)
            + 0.14 * df["web_dev_score"].fillna(0.0)
            + 0.12 * df["ai_ml_score"].fillna(0.0)
        )

        df["practical_exposure"] = (
            df["projects_count"].fillna(0.0) * 1.2
            + df["certifications_count"].fillna(0.0) * 0.6
            + df["internship_count"].fillna(0.0) * 3.0
            + df["internship_duration_months"].fillna(0.0) * 0.5
        )

        df["soft_skill_index"] = (
            0.45 * df["communication_score"].fillna(0.0)
            + 0.40 * df["aptitude_score"].fillna(0.0)
            + 0.15 * df["extracurricular_score"].fillna(0.0)
        )

        return df[RAW_FEATURES + ENGINEERED_FEATURES]


def load_and_clean_dataset(csv_path: str) -> Tuple[pd.DataFrame, dict]:
    """Load CSV, drop duplicates, validate target & feature ranges, return audit summary."""
    raw_df = pd.read_csv(csv_path)
    initial_rows = len(raw_df)

    missing_cols = [c for c in RAW_FEATURES + [TARGET_COLUMN] if c not in raw_df.columns]
    if missing_cols:
        raise ValueError(f"Dataset is missing required columns: {missing_cols}")

    missing_before = int(raw_df[RAW_FEATURES + [TARGET_COLUMN]].isna().sum().sum())

    # Remove exact duplicate records
    df = raw_df.drop_duplicates().copy()
    duplicates_removed = initial_rows - len(df)

    # Drop rows with missing or non-positive target
    df[TARGET_COLUMN] = pd.to_numeric(df[TARGET_COLUMN], errors="coerce")
    df = df.dropna(subset=[TARGET_COLUMN])
    df = df[df[TARGET_COLUMN] > 0].copy()

    # Validate branch values
    df["branch"] = df["branch"].astype(str).str.strip()
    invalid_branch_mask = ~df["branch"].isin(ALLOWED_BRANCHES)
    invalid_branch_rows = int(invalid_branch_mask.sum())
    df = df[~invalid_branch_mask].copy()

    # Validate numeric bounds (clip out-of-range anomalies only? No — reject strictly invalid rows)
    out_of_range_removed = 0
    for col, (lo, hi) in NUMERIC_FEATURE_BOUNDS.items():
        df[col] = pd.to_numeric(df[col], errors="coerce")
        valid_mask = df[col].isna() | ((df[col] >= lo) & (df[col] <= hi))
        removed = int((~valid_mask).sum())
        out_of_range_removed += removed
        df = df[valid_mask].copy()

    # Enforce logical internship consistency
    df.loc[df["internship_count"] == 0, "internship_duration_months"] = 0.0

    report = {
        "initial_rows": initial_rows,
        "cleaned_rows": len(df),
        "duplicates_removed": duplicates_removed,
        "invalid_branch_rows_removed": invalid_branch_rows,
        "out_of_range_rows_removed": out_of_range_removed,
        "missing_values_imputed_in_pipeline": missing_before,
    }
    return df.reset_index(drop=True), report


def build_preprocessor(scale_numeric: bool = True) -> ColumnTransformer:
    """Create leakage-free ColumnTransformer for numeric & categorical features."""
    all_numeric = NUMERIC_FEATURES + ENGINEERED_FEATURES
    num_steps = [("imputer", SimpleImputer(strategy="median"))]
    if scale_numeric:
        num_steps.append(("scaler", StandardScaler()))

    cat_pipeline = Pipeline(
        steps=[
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ]
    )

    return ColumnTransformer(
        transformers=[
            ("num", Pipeline(num_steps), all_numeric),
            ("cat", cat_pipeline, CATEGORICAL_FEATURES),
        ],
        remainder="drop",
    )


def build_model_pipeline(estimator, scale_numeric: bool = True) -> Pipeline:
    """Combine feature engineering, preprocessing, and estimator into one Pipeline."""
    return Pipeline(
        steps=[
            ("feature_engineer", PlacementFeatureEngineer()),
            ("preprocessor", build_preprocessor(scale_numeric=scale_numeric)),
            ("model", estimator),
        ]
    )
