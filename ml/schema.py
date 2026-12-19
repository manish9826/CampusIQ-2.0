"""Shared feature schema and validation bounds for CampusIQ 2.0 ML pipeline.

Ensures training, evaluation, API validation, and inference use one exact contract.
"""

from __future__ import annotations

from typing import Dict, List, Tuple

TARGET_COLUMN = "package_lpa"

ALLOWED_BRANCHES: List[str] = [
    "CSE",
    "IT",
    "AI/DS",
    "ECE",
    "EEE",
    "Mechanical",
    "Civil",
    "Chemical",
]

NUMERIC_FEATURE_BOUNDS: Dict[str, Tuple[float, float]] = {
    "tenth_percentage": (0.0, 100.0),
    "twelfth_percentage": (0.0, 100.0),
    "cgpa": (0.0, 10.0),
    "graduation_year": (2020.0, 2032.0),
    "programming_score": (0.0, 100.0),
    "dsa_score": (0.0, 100.0),
    "db_score": (0.0, 100.0),
    "web_dev_score": (0.0, 100.0),
    "ai_ml_score": (0.0, 100.0),
    "projects_count": (0.0, 25.0),
    "certifications_count": (0.0, 25.0),
    "internship_count": (0.0, 10.0),
    "internship_duration_months": (0.0, 36.0),
    "aptitude_score": (0.0, 100.0),
    "communication_score": (0.0, 100.0),
    "extracurricular_score": (0.0, 100.0),
}

CATEGORICAL_FEATURES: List[str] = ["branch"]
NUMERIC_FEATURES: List[str] = list(NUMERIC_FEATURE_BOUNDS.keys())
RAW_FEATURES: List[str] = NUMERIC_FEATURES + CATEGORICAL_FEATURES

ENGINEERED_FEATURES: List[str] = [
    "academic_composite",
    "tech_skill_index",
    "practical_exposure",
    "soft_skill_index",
]

FEATURE_LABELS: Dict[str, str] = {
    "tenth_percentage": "10th Percentage",
    "twelfth_percentage": "12th Percentage",
    "cgpa": "Graduation CGPA",
    "branch": "Engineering Branch",
    "graduation_year": "Graduation Year",
    "programming_score": "Programming Skills",
    "dsa_score": "DSA Proficiency",
    "db_score": "Database & SQL",
    "web_dev_score": "Web Development",
    "ai_ml_score": "AI/ML Knowledge",
    "projects_count": "Projects Count",
    "certifications_count": "Certifications",
    "internship_count": "Internship Count",
    "internship_duration_months": "Internship Duration (mo)",
    "aptitude_score": "Aptitude Score",
    "communication_score": "Communication Score",
    "extracurricular_score": "Extracurriculars",
    "academic_composite": "Academic Composite",
    "tech_skill_index": "Technical Skill Index",
    "practical_exposure": "Practical Exposure",
    "soft_skill_index": "Soft Skills Index",
}

DATASET_PROVENANCE = (
    "SYNTHETIC DEMONSTRATION DATASET — Programmatically generated for "
    "development, testing, and educational illustration. Does not represent "
    "real college placement records or verified market salary guarantees."
)
