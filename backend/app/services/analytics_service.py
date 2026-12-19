"""Real dataset-backed analytics computation for CampusIQ 2.0 Analytics Center."""

from __future__ import annotations

from functools import lru_cache
from typing import Dict, List

import numpy as np
import pandas as pd

from app.core.config import settings
from app.services.ml_service import get_predictor
from ml.preprocessing import load_and_clean_dataset
from ml.schema import TARGET_COLUMN


@lru_cache(maxsize=2)
def _load_cached_dataset(path: str) -> pd.DataFrame:
    df, _ = load_and_clean_dataset(path)
    return df


def get_dataset_analytics(branch_filter: str | None = None) -> Dict:
    """Compute all chart datasets directly from the cleaned CSV and model metadata."""
    df_all = _load_cached_dataset(settings.DATASET_PATH)
    df = df_all.copy()
    if branch_filter and branch_filter != "All":
        df = df[df["branch"] == branch_filter].copy()

    predictor = get_predictor()
    meta = predictor.metadata

    sample_size = int(len(df))
    if sample_size == 0:
        return {
            "sample_size": 0,
            "is_synthetic_dataset": bool(meta.get("is_synthetic_dataset", True)),
            "dataset_provenance": meta.get("dataset_provenance", ""),
            "summary": {},
            "cgpa_vs_salary": [],
            "internship_vs_salary": [],
            "projects_vs_salary": [],
            "branch_vs_salary": [],
            "skills_vs_salary": [],
            "salary_distribution": [],
            "model_comparison": meta.get("model_comparison", []),
            "feature_importance": meta.get("feature_importance", []),
        }

    # 1. CGPA vs Salary (binned trend + sample scatter capped for chart legibility)
    df["cgpa_bin"] = pd.cut(df["cgpa"], bins=[0, 6.0, 7.0, 7.5, 8.0, 8.5, 9.0, 10.0])
    cgpa_grouped = (
        df.groupby("cgpa_bin", observed=False)[TARGET_COLUMN]
        .agg(["mean", "count"])
        .reset_index()
    )
    cgpa_vs_salary = [
        {
            "band": str(row["cgpa_bin"]),
            "avg_lpa": round(float(row["mean"]), 2),
            "count": int(row["count"]),
        }
        for _, row in cgpa_grouped.iterrows()
        if int(row["count"]) > 0
    ]

    sample_scatter = df.sample(n=min(180, len(df)), random_state=42)[["cgpa", "branch", TARGET_COLUMN]]
    cgpa_scatter = [
        {
            "cgpa": round(float(r["cgpa"]), 2),
            "package_lpa": round(float(r[TARGET_COLUMN]), 2),
            "branch": str(r["branch"]),
        }
        for _, r in sample_scatter.iterrows()
    ]

    # 2. Internship vs Salary
    intern_grp = (
        df.groupby("internship_count")[TARGET_COLUMN]
        .agg(["mean", "median", "count"])
        .reset_index()
        .sort_values("internship_count")
    )
    internship_vs_salary = [
        {
            "internships": int(r["internship_count"]),
            "label": f"{int(r['internship_count'])} Intern{'s' if int(r['internship_count']) != 1 else ''}",
            "avg_lpa": round(float(r["mean"]), 2),
            "median_lpa": round(float(r["median"]), 2),
            "count": int(r["count"]),
        }
        for _, r in intern_grp.iterrows()
        if int(r["count"]) >= 2
    ]

    # 3. Projects vs Salary
    df["proj_bucket"] = df["projects_count"].clip(upper=7)
    proj_grp = (
        df.groupby("proj_bucket")[TARGET_COLUMN]
        .agg(["mean", "count"])
        .reset_index()
        .sort_values("proj_bucket")
    )
    projects_vs_salary = [
        {
            "projects": f"{int(r['proj_bucket'])}{'+' if int(r['proj_bucket']) == 7 else ''}",
            "avg_lpa": round(float(r["mean"]), 2),
            "count": int(r["count"]),
        }
        for _, r in proj_grp.iterrows()
        if int(r["count"]) >= 2
    ]

    # 4. Branch vs Salary (always computed across all branches for fair comparison)
    branch_grp = (
        df_all.groupby("branch")[TARGET_COLUMN]
        .agg(["mean", "median", "max", "count"])
        .reset_index()
        .sort_values("mean", ascending=False)
    )
    branch_vs_salary = [
        {
            "branch": str(r["branch"]),
            "avg_lpa": round(float(r["mean"]), 2),
            "median_lpa": round(float(r["median"]), 2),
            "max_lpa": round(float(r["max"]), 2),
            "count": int(r["count"]),
        }
        for _, r in branch_grp.iterrows()
    ]

    # 5. Technical Skill Index vs Salary
    tech_idx = (
        0.28 * df["programming_score"]
        + 0.32 * df["dsa_score"]
        + 0.14 * df["db_score"]
        + 0.14 * df["web_dev_score"]
        + 0.12 * df["ai_ml_score"]
    )
    df["tech_band"] = pd.cut(tech_idx, bins=[0, 45, 55, 65, 75, 85, 100])
    skill_grp = (
        df.groupby("tech_band", observed=False)[TARGET_COLUMN]
        .agg(["mean", "count"])
        .reset_index()
    )
    skills_vs_salary = [
        {
            "band": str(r["tech_band"]),
            "avg_lpa": round(float(r["mean"]), 2),
            "count": int(r["count"]),
        }
        for _, r in skill_grp.iterrows()
        if int(r["count"]) > 0
    ]

    # 6. Salary Distribution Histogram
    hist_counts, hist_edges = np.histogram(df[TARGET_COLUMN].values, bins=12)
    salary_distribution: List[Dict] = []
    for i in range(len(hist_counts)):
        lo = round(float(hist_edges[i]), 1)
        hi = round(float(hist_edges[i + 1]), 1)
        salary_distribution.append(
            {
                "range": f"{lo}-{hi}",
                "count": int(hist_counts[i]),
            }
        )

    return {
        "sample_size": sample_size,
        "total_dataset_rows": int(len(df_all)),
        "selected_branch": branch_filter or "All",
        "available_branches": sorted(df_all["branch"].unique().tolist()),
        "is_synthetic_dataset": bool(meta.get("is_synthetic_dataset", True)),
        "dataset_provenance": meta.get("dataset_provenance", ""),
        "summary": {
            "avg_lpa": round(float(df[TARGET_COLUMN].mean()), 2),
            "median_lpa": round(float(df[TARGET_COLUMN].median()), 2),
            "min_lpa": round(float(df[TARGET_COLUMN].min()), 2),
            "max_lpa": round(float(df[TARGET_COLUMN].max()), 2),
            "avg_cgpa": round(float(df["cgpa"].mean()), 2),
        },
        "cgpa_vs_salary": cgpa_vs_salary,
        "cgpa_scatter": cgpa_scatter,
        "internship_vs_salary": internship_vs_salary,
        "projects_vs_salary": projects_vs_salary,
        "branch_vs_salary": branch_vs_salary,
        "skills_vs_salary": skills_vs_salary,
        "salary_distribution": salary_distribution,
        "model_comparison": meta.get("model_comparison", []),
        "feature_importance": meta.get("feature_importance", []),
    }


def get_industry_insights() -> Dict:
    """Provide role guidance clearly separated from synthetic dataset statistics."""
    df_all = _load_cached_dataset(settings.DATASET_PATH)
    predictor = get_predictor()
    meta = predictor.metadata

    branch_stats = (
        df_all.groupby("branch")[TARGET_COLUMN]
        .agg(["mean", "median", "count"])
        .reset_index()
        .sort_values("mean", ascending=False)
    )
    dataset_benchmarks = [
        {
            "branch": str(r["branch"]),
            "sample_count": int(r["count"]),
            "avg_lpa": round(float(r["mean"]), 2),
            "median_lpa": round(float(r["median"]), 2),
        }
        for _, r in branch_stats.iterrows()
    ]

    role_categories = [
        {
            "category": "Product Software Engineering",
            "roles": ["Software Development Engineer", "Backend Engineer", "Full Stack Developer"],
            "core_skills": ["DSA", "System Design Basics", "SQL & Databases", "REST APIs", "Git & Testing"],
            "branch_affinity": ["CSE", "IT", "ECE"],
            "prep_tip": "Prioritize medium/hard problem-solving, clean code readability, and 2 deployed full-stack apps.",
        },
        {
            "category": "Data & AI Engineering",
            "roles": ["ML Engineer", "Data Scientist", "Data Analyst", "AI Systems Engineer"],
            "core_skills": ["Python", "Statistics & SQL", "Scikit-learn / PyTorch", "Feature Engineering", "Data Viz"],
            "branch_affinity": ["AI/DS", "CSE", "IT"],
            "prep_tip": "Showcase reproducible evaluation metrics, ablation studies, and clean API model serving.",
        },
        {
            "category": "Cloud, DevOps & Platform",
            "roles": ["Cloud Engineer", "Site Reliability Engineer", "DevOps Engineer"],
            "core_skills": ["Linux", "Docker & CI/CD", "Networking", "Databases", "Observability"],
            "branch_affinity": ["CSE", "IT", "ECE", "EEE"],
            "prep_tip": "Automate deployments end-to-end and document monitoring, rollback, and security configs.",
        },
        {
            "category": "Core Engineering & Embedded",
            "roles": ["Embedded Systems Engineer", "Hardware Engineer", "Process / Design Engineer"],
            "core_skills": ["C/C++", "Domain Fundamentals", "CAD / Simulation", "Aptitude", "Communication"],
            "branch_affinity": ["ECE", "EEE", "Mechanical", "Chemical", "Civil"],
            "prep_tip": "Pair strong domain fundamentals with simulation/hardware lab projects and clear explanations.",
        },
        {
            "category": "Consulting, FinTech & Analytics",
            "roles": ["Business Analyst", "Technology Consultant", "Risk / Product Analyst"],
            "core_skills": ["SQL", "Excel & BI", "Aptitude", "Case Communication", "Python Basics"],
            "branch_affinity": ["CSE", "IT", "ECE", "EEE", "Mechanical", "Civil", "Chemical", "AI/DS"],
            "prep_tip": "Focus on structured estimation cases, data storytelling, and crisp stakeholder communication.",
        },
    ]

    return {
        "is_synthetic_dataset": bool(meta.get("is_synthetic_dataset", True)),
        "disclosure": (
            "Industry categories and role requirements are general career guidance. "
            "No company-specific hiring counts, partnerships, or guaranteed packages are fabricated. "
            "Branch benchmarks below reflect the synthetic demonstration dataset only."
        ),
        "role_categories": role_categories,
        "dataset_benchmarks": dataset_benchmarks,
        "sample_size": int(len(df_all)),
    }
