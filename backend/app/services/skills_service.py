"""Transparent rule-based Skill Gap Analyzer."""

from __future__ import annotations

from typing import Dict, List

SKILL_METADATA = [
    {
        "key": "programming_score",
        "label": "Core Programming",
        "target": 80,
        "tech": ["Python", "Java / C++", "OOP Design", "Clean Code & Testing"],
        "project": "Build a CLI task/log analyzer with unit tests and modular architecture.",
    },
    {
        "key": "dsa_score",
        "label": "Data Structures & Algorithms",
        "target": 78,
        "tech": ["Arrays & HashMaps", "Trees & Graphs", "Dynamic Programming", "Sliding Window"],
        "project": "Solve 120+ structured LeetCode patterns and maintain a complexity journal.",
    },
    {
        "key": "db_score",
        "label": "Databases & SQL",
        "target": 75,
        "tech": ["PostgreSQL", "Indexing & Query Plans", "Normalization", "Redis Caching"],
        "project": "Design an inventory schema with composite indexes, transactions, and benchmark queries.",
    },
    {
        "key": "web_dev_score",
        "label": "Web & API Development",
        "target": 75,
        "tech": ["React / TypeScript", "FastAPI / Node.js", "REST & Auth (JWT)", "Docker Basics"],
        "project": "Ship a deployed full-stack app with authentication, pagination, and CI tests.",
    },
    {
        "key": "ai_ml_score",
        "label": "AI & Machine Learning",
        "target": 70,
        "tech": ["Scikit-learn Pipelines", "Feature Engineering", "Pandas / NumPy", "Model Evaluation"],
        "project": "Train, evaluate, and serve a tabular regression or NLP classifier via FastAPI.",
    },
    {
        "key": "aptitude_score",
        "label": "Aptitude & Quant",
        "target": 75,
        "tech": ["Probability & Stats", "Logical Puzzles", "Data Interpretation", "Time-boxed Sets"],
        "project": "Complete two timed 30-minute placement aptitude mocks every week.",
    },
    {
        "key": "communication_score",
        "label": "Communication & HR",
        "target": 76,
        "tech": ["STAR Method Stories", "System Walkthroughs", "Resume Impact Bullets", "Mock Interviews"],
        "project": "Record 3-minute explanations of each flagship project and refine clarity.",
    },
]


def analyze_skill_gaps(features: Dict) -> Dict:
    skills_detail: List[Dict] = []
    strong: List[Dict] = []
    intermediate: List[Dict] = []
    needs_improvement: List[Dict] = []

    for meta in SKILL_METADATA:
        score = round(float(features.get(meta["key"], 0.0)), 1)
        target = meta["target"]
        gap = round(max(0.0, target - score), 1)
        if score >= 75:
            level = "Strong"
            priority = "Low"
        elif score >= 55:
            level = "Intermediate"
            priority = "Medium"
        else:
            level = "Needs Improvement"
            priority = "High"

        item = {
            "key": meta["key"],
            "label": meta["label"],
            "score": score,
            "target": target,
            "gap": gap,
            "level": level,
            "priority": priority,
            "recommended_technologies": meta["tech"],
            "suggested_project": meta["project"],
        }
        skills_detail.append(item)
        if level == "Strong":
            strong.append(item)
        elif level == "Intermediate":
            intermediate.append(item)
        else:
            needs_improvement.append(item)

    # Sort recommendations by largest gap first
    priority_sorted = sorted(skills_detail, key=lambda x: x["gap"], reverse=True)
    recommended_projects = [
        {
            "skill": item["label"],
            "priority": item["priority"],
            "idea": item["suggested_project"],
            "technologies": item["recommended_technologies"],
        }
        for item in priority_sorted[:4]
    ]

    recommended_technologies = []
    seen = set()
    for item in priority_sorted[:4]:
        for t in item["recommended_technologies"]:
            if t not in seen:
                seen.add(t)
                recommended_technologies.append({"name": t, "skill": item["label"], "priority": item["priority"]})

    avg_skill = round(sum(s["score"] for s in skills_detail) / len(skills_detail), 1)

    return {
        "average_skill_score": avg_skill,
        "skills": skills_detail,
        "strong_skills": strong,
        "intermediate_skills": intermediate,
        "needs_improvement": needs_improvement,
        "recommended_technologies": recommended_technologies[:10],
        "recommended_projects": recommended_projects,
        "methodology": "Rule-based comparison against configurable placement readiness target benchmarks.",
    }
