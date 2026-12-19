"""Inference wrapper for loading the trained CampusIQ 2.0 pipeline and explaining predictions."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Dict, List

import joblib
import numpy as np
import pandas as pd

from ml.schema import FEATURE_LABELS, RAW_FEATURES


class SalaryPredictor:
    """Loads persisted joblib pipeline + metadata and generates real predictions."""

    def __init__(
        self,
        model_path: str = "trained_models/salary_pipeline.joblib",
        metadata_path: str = "trained_models/model_metadata.json",
    ) -> None:
        self.model_path = Path(model_path)
        self.metadata_path = Path(metadata_path)
        self.pipeline = None
        self.metadata: Dict = {}
        self.load()

    def load(self) -> None:
        if not self.model_path.exists() or not self.metadata_path.exists():
            raise FileNotFoundError(
                f"Trained model artifacts not found at {self.model_path} / {self.metadata_path}. "
                "Run `python -m ml.train` first."
            )
        self.pipeline = joblib.load(self.model_path)
        with self.metadata_path.open("r", encoding="utf-8") as f:
            self.metadata = json.load(f)

    def _to_dataframe(self, payload: Dict) -> pd.DataFrame:
        row = {col: payload[col] for col in RAW_FEATURES}
        if float(row["internship_count"]) == 0:
            row["internship_duration_months"] = 0.0
        return pd.DataFrame([row], columns=RAW_FEATURES)

    def predict_raw(self, payload: Dict) -> float:
        df = self._to_dataframe(payload)
        pred = float(self.pipeline.predict(df)[0])
        return max(1.0, round(pred, 2))

    def _compute_local_contributions(self, payload: Dict, predicted_lpa: float) -> List[Dict]:
        """Measure each feature's approximate impact vs the training median reference profile.

        Computes exact model delta when replacing one feature with the dataset median,
        so positive values indicate factors pushing this prediction above the baseline.
        """
        ref = self.metadata.get("reference_profile", {})
        if not ref:
            return []

        rows = []
        keys = [k for k in RAW_FEATURES if k in ref]
        for key in keys:
            modified = {col: payload[col] for col in RAW_FEATURES}
            modified[key] = ref[key]
            if key == "internship_count" and float(ref[key]) == 0:
                modified["internship_duration_months"] = 0.0
            rows.append(modified)

        batch_df = pd.DataFrame(rows, columns=RAW_FEATURES)
        alt_preds = self.pipeline.predict(batch_df)

        contributions = []
        for idx, key in enumerate(keys):
            delta = float(predicted_lpa - alt_preds[idx])
            contributions.append(
                {
                    "feature": key,
                    "label": FEATURE_LABELS.get(key, key),
                    "value": payload[key],
                    "baseline": ref[key],
                    "impact_lpa": round(delta, 2),
                }
            )

        contributions.sort(key=lambda item: abs(item["impact_lpa"]), reverse=True)
        return contributions

    def predict(self, payload: Dict) -> Dict:
        predicted_lpa = self.predict_raw(payload)
        residual_std = float(self.metadata.get("residual_std_lpa", 1.2))
        # Approximate ~80% residual interval (z=1.28)
        half_width = round(1.28 * residual_std, 2)
        low_lpa = max(1.5, round(predicted_lpa - half_width, 2))
        high_lpa = round(predicted_lpa + half_width, 2)
        monthly_inr = round((predicted_lpa * 100000.0) / 12.0, 0)

        contributions = self._compute_local_contributions(payload, predicted_lpa)
        dataset_stats = self.metadata.get("dataset_stats", {})
        dataset_avg = float(dataset_stats.get("avg_package_lpa", 0.0))

        return {
            "predicted_package_lpa": predicted_lpa,
            "monthly_equivalent_inr": int(monthly_inr),
            "interval_low_lpa": low_lpa,
            "interval_high_lpa": high_lpa,
            "interval_method": self.metadata.get(
                "interval_method",
                "Approximate residual-based band (±1.28 × test residual std).",
            ),
            "dataset_avg_lpa": dataset_avg,
            "vs_dataset_avg_lpa": round(predicted_lpa - dataset_avg, 2) if dataset_avg else 0.0,
            "model_name": self.metadata.get("selected_model", "Unknown"),
            "model_version": self.metadata.get("model_version", "v2.0"),
            "model_metrics": self.metadata.get("selected_metrics", {}).get("test_metrics", {}),
            "is_synthetic_dataset": bool(self.metadata.get("is_synthetic_dataset", True)),
            "contributions": contributions[:10],
        }
