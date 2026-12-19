"""Transparent, configurable Placement Readiness scoring engine.

NOTE: This produces an application-defined readiness indicator (0-100) based on
explicit weighted rubrics. It is NOT a statistically verified probability of
receiving a job offer.
"""

from __future__ import annotations

from typing import Dict, List

READINESS_WEIGHTS: Dict[str, float] = {
    "academic": 0.16,
    "technical": 0.22,
    "dsa": 0.18,
    "projects": 0.14,
    "internships": 0.14,
    "communication": 0.08,
    "aptitude": 0.08,
}


def compute_readiness_analysis(features: Dict) -> Dict:
    cgpa_norm = min(100.0, (float(features["cgpa"]) / 10.0) * 100.0)
    academic_score = (
        0.65 * cgpa_norm
        + 0.20 * float(features["twelfth_percentage"])
        + 0.15 * float(features["tenth_percentage"])
    )

    technical_score = (
        0.34 * float(features["programming_score"])
        + 0.22 * float(features["db_score"])
        + 0.22 * float(features["web_dev_score"])
        + 0.22 * float(features["ai_ml_score"])
    )

    dsa_score = float(features["dsa_score"])

    projects_score = min(
        100.0,
        float(features["projects_count"]) * 18.0 + float(features["certifications_count"]) * 7.0,
    )

    intern_cnt = float(features["internship_count"])
    intern_dur = float(features["internship_duration_months"]) if intern_cnt > 0 else 0.0
    internships_score = min(100.0, intern_cnt * 32.0 + intern_dur * 5.0)

    communication_score = float(features["communication_score"])
    aptitude_score = float(features["aptitude_score"])

    raw_categories = [
        ("academic", "Academic Performance", academic_score, "Maintain strong CGPA & board consistency."),
        ("technical", "Technical Skills", technical_score, "Deepen core programming, databases, web, and AI/ML."),
        ("dsa", "DSA Proficiency", dsa_score, "Practice graphs, DP, trees, and timed coding contests."),
        ("projects", "Projects & Certs", projects_score, "Ship deployed full-stack or ML projects with clean READMEs."),
        ("internships", "Internship Experience", internships_score, "Gain hands-on industry/research exposure or open-source work."),
        ("communication", "Communication Skills", communication_score, "Run mock behavioral interviews and clear technical walkthroughs."),
        ("aptitude", "Aptitude & Reasoning", aptitude_score, "Practice quantitative, logical, and data interpretation sets."),
    ]

    categories: List[Dict] = []
    overall = 0.0
    for key, label, score, tip in raw_categories:
        clamped = round(max(0.0, min(100.0, score)), 1)
        weight = READINESS_WEIGHTS[key]
        overall += clamped * weight
        status = "Strong" if clamped >= 75 else ("Developing" if clamped >= 55 else "Needs Focus")
        categories.append(
            {
                "key": key,
                "label": label,
                "score": clamped,
                "weight_pct": int(round(weight * 100)),
                "status": status,
                "guidance": tip,
            }
        )

    overall_score = round(overall, 1)
    if overall_score >= 80:
        tier = "Interview Ready"
    elif overall_score >= 65:
        tier = "Competitive Track"
    elif overall_score >= 50:
        tier = "Foundation Building"
    else:
        tier = "Early Preparation"

    sorted_cats = sorted(categories, key=lambda c: c["score"], reverse=True)
    strengths = [
        f"{c['label']} ({c['score']}/100) — above core benchmark."
        for c in sorted_cats
        if c["score"] >= 70
    ][:4]
    weaknesses = [
        f"{c['label']} ({c['score']}/100) — {c['guidance']}"
        for c in reversed(sorted_cats)
        if c["score"] < 68
    ][:4]

    priority_areas = [
        {
            "area": c["label"],
            "score": c["score"],
            "gap_to_75": round(max(0.0, 75.0 - c["score"]), 1),
            "action": c["guidance"],
        }
        for c in sorted(categories, key=lambda x: x["score"])[:3]
    ]

    recommendations = [c["guidance"] for c in sorted(categories, key=lambda x: x["score"])[:3]]
    if not recommendations:
        recommendations = ["Continue mock interviews and refine system design explanations."]

    return {
        "overall_score": overall_score,
        "tier": tier,
        "categories": categories,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "priority_areas": priority_areas,
        "recommendations": recommendations,
        "weights": {k: int(round(v * 100)) for k, v in READINESS_WEIGHTS.items()},
        "disclaimer": (
            "Application-defined readiness indicator computed from transparent weighted rubrics. "
            "It is NOT a verified probability of placement or guarantee of hiring."
        ),
    }
