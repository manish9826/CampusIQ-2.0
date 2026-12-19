"""Generate a clearly labelled synthetic campus placement demonstration dataset.

IMPORTANT:
This script creates synthetic data purely for development, testing, and
demonstration purposes. Generated records MUST NOT be presented as real
university placement outcomes or real company offers.
"""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import pandas as pd

from ml.schema import ALLOWED_BRANCHES, TARGET_COLUMN

BRANCH_WEIGHTS = [0.28, 0.16, 0.14, 0.14, 0.08, 0.09, 0.06, 0.05]

BRANCH_MULTIPLIERS = {
    "CSE": 1.18,
    "AI/DS": 1.16,
    "IT": 1.10,
    "ECE": 0.96,
    "EEE": 0.88,
    "Mechanical": 0.80,
    "Chemical": 0.82,
    "Civil": 0.74,
}


def generate_synthetic_dataset(n_samples: int = 1200, seed: int = 42) -> pd.DataFrame:
    """Create a realistic-looking synthetic demonstration dataset."""
    rng = np.random.default_rng(seed)

    # Underlying latent capability creates realistic correlations between features
    latent_ability = rng.normal(0.0, 1.0, n_samples)

    branches = rng.choice(ALLOWED_BRANCHES, size=n_samples, p=BRANCH_WEIGHTS)
    graduation_year = rng.choice([2023, 2024, 2025, 2026, 2027], size=n_samples, p=[0.12, 0.22, 0.28, 0.26, 0.12])

    tenth_percentage = np.clip(rng.normal(81 + 6.5 * latent_ability, 7.5, n_samples), 48, 99.2).round(1)
    twelfth_percentage = np.clip(0.55 * tenth_percentage + 0.45 * rng.normal(79 + 7.0 * latent_ability, 8.0, n_samples), 45, 99.0).round(1)
    cgpa = np.clip(rng.normal(7.4 + 0.85 * latent_ability, 0.65, n_samples), 4.8, 9.95).round(2)

    # Technical skills correlate modestly with latent ability and branch
    cs_bonus = np.isin(branches, ["CSE", "IT", "AI/DS"]).astype(float) * 8.0
    aiml_bonus = (branches == "AI/DS").astype(float) * 12.0 + (branches == "CSE").astype(float) * 4.0

    programming_score = np.clip(rng.normal(62 + 12 * latent_ability + cs_bonus, 12, n_samples), 15, 100).round(1)
    dsa_score = np.clip(rng.normal(56 + 13 * latent_ability + cs_bonus, 14, n_samples), 10, 100).round(1)
    db_score = np.clip(rng.normal(58 + 10 * latent_ability + 0.6 * cs_bonus, 13, n_samples), 12, 100).round(1)
    web_dev_score = np.clip(rng.normal(55 + 9 * latent_ability + 0.8 * cs_bonus, 15, n_samples), 10, 100).round(1)
    ai_ml_score = np.clip(rng.normal(48 + 10 * latent_ability + aiml_bonus, 16, n_samples), 5, 100).round(1)

    # Projects, certifications, internships
    projects_lam = np.clip(2.6 + 1.2 * latent_ability + 0.08 * cs_bonus, 0.5, 9.0)
    projects_count = np.clip(rng.poisson(projects_lam), 0, 12).astype(int)

    certs_lam = np.clip(1.8 + 0.7 * latent_ability, 0.3, 6.0)
    certifications_count = np.clip(rng.poisson(certs_lam), 0, 10).astype(int)

    intern_lam = np.clip(1.0 + 0.75 * latent_ability + 0.03 * cs_bonus, 0.15, 4.0)
    internship_count = np.clip(rng.poisson(intern_lam), 0, 5).astype(int)

    # Duration strictly 0 when internship_count == 0
    avg_dur = np.clip(rng.normal(2.8, 0.9, n_samples), 1.0, 6.0)
    internship_duration_months = np.where(
        internship_count == 0,
        0.0,
        np.clip(internship_count * avg_dur, 1.0, 24.0),
    ).round(1)

    aptitude_score = np.clip(rng.normal(66 + 9.5 * latent_ability, 12, n_samples), 20, 100).round(1)
    communication_score = np.clip(rng.normal(67 + 7.5 * latent_ability, 12, n_samples), 22, 100).round(1)
    extracurricular_score = np.clip(rng.normal(58 + 5.0 * latent_ability, 16, n_samples), 10, 100).round(1)

    # Compute synthetic target (INR LPA) with non-linear interactions + realistic noise
    branch_mult = np.array([BRANCH_MULTIPLIERS[b] for b in branches])
    year_trend = (graduation_year - 2023) * 0.25

    tech_core = (
        0.28 * programming_score
        + 0.34 * dsa_score
        + 0.13 * db_score
        + 0.13 * web_dev_score
        + 0.12 * ai_ml_score
    )
    academic_core = 0.65 * (cgpa * 10.0) + 0.20 * twelfth_percentage + 0.15 * tenth_percentage
    soft_core = 0.45 * communication_score + 0.40 * aptitude_score + 0.15 * extracurricular_score

    # Non-linear top-performer synergy (mimics tier-1 product hiring curves)
    synergy = np.where((dsa_score > 78) & (cgpa > 8.2) & (internship_count >= 1), 2.8, 0.0)
    synergy += np.where((ai_ml_score > 80) & (projects_count >= 4), 1.6, 0.0)

    base_lpa = (
        2.1
        + 0.032 * academic_core
        + 0.068 * tech_core
        + 0.025 * soft_core
        + 0.48 * np.minimum(projects_count, 8)
        + 0.22 * np.minimum(certifications_count, 6)
        + 1.35 * np.minimum(internship_count, 4)
        + 0.24 * np.minimum(internship_duration_months, 12)
        + synergy
        + year_trend
    )

    noise = rng.normal(0.0, 1.15, n_samples)
    package_lpa = np.clip(base_lpa * branch_mult + noise, 2.4, 42.0).round(2)

    df = pd.DataFrame(
        {
            "tenth_percentage": tenth_percentage,
            "twelfth_percentage": twelfth_percentage,
            "cgpa": cgpa,
            "branch": branches,
            "graduation_year": graduation_year,
            "programming_score": programming_score,
            "dsa_score": dsa_score,
            "db_score": db_score,
            "web_dev_score": web_dev_score,
            "ai_ml_score": ai_ml_score,
            "projects_count": projects_count,
            "certifications_count": certifications_count,
            "internship_count": internship_count,
            "internship_duration_months": internship_duration_months,
            "aptitude_score": aptitude_score,
            "communication_score": communication_score,
            "extracurricular_score": extracurricular_score,
            TARGET_COLUMN: package_lpa,
        }
    )

    # Inject a tiny realistic handful of missing values & duplicates to verify cleaning pipeline
    df.loc[rng.choice(n_samples, 8, replace=False), "extracurricular_score"] = np.nan
    df.loc[rng.choice(n_samples, 6, replace=False), "db_score"] = np.nan
    df.loc[rng.choice(n_samples, 5, replace=False), "twelfth_percentage"] = np.nan
    duplicates = df.sample(5, random_state=seed)
    df = pd.concat([df, duplicates], ignore_index=True)

    return df


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate synthetic CampusIQ dataset.")
    parser.add_argument("--rows", type=int, default=1200, help="Number of base records to generate.")
    parser.add_argument("--seed", type=int, default=42, help="Random seed.")
    parser.add_argument(
        "--output",
        type=str,
        default="dataset/campus_placement_synthetic.csv",
        help="Output CSV path.",
    )
    args = parser.parse_args()

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    df = generate_synthetic_dataset(n_samples=args.rows, seed=args.seed)
    df.to_csv(out_path, index=False)
    print(f"Generated {len(df)} synthetic demonstration rows -> {out_path}")
    print(f"Package LPA summary: min={df[TARGET_COLUMN].min():.2f}, mean={df[TARGET_COLUMN].mean():.2f}, max={df[TARGET_COLUMN].max():.2f}")


if __name__ == "__main__":
    main()
