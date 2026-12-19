"""Personalized 30 / 60 / 90-Day Career Roadmap generator."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Dict, List

from app.services.skills_service import analyze_skill_gaps


def build_roadmap_blueprint(features: Dict, target_role: str) -> Dict:
    """Create a structured 30/60/90 day task list prioritized around the student's lowest skills."""
    gap_analysis = analyze_skill_gaps(features)
    weakest = sorted(gap_analysis["skills"], key=lambda s: s["score"])
    top_focus = [s["label"] for s in weakest[:3]]

    today = date.today()

    def due(days_from_now: int) -> str:
        return (today + timedelta(days=days_from_now)).isoformat()

    dsa_priority = "High" if float(features.get("dsa_score", 0)) < 70 else "Medium"
    proj_priority = "High" if int(features.get("projects_count", 0)) < 3 else "Medium"
    intern_priority = "High" if int(features.get("internship_count", 0)) == 0 else "Medium"
    comm_priority = "High" if float(features.get("communication_score", 0)) < 68 else "Medium"

    tasks: List[Dict] = [
        # --- 30-DAY PLAN: Foundation ---
        {
            "phase_days": 30,
            "week_number": 1,
            "category": "DSA Practice",
            "title": "Arrays, Strings & Hashing Core Patterns",
            "description": "Solve 15 foundational problems covering two-pointers, sliding window, and hash maps. Track time/space complexity.",
            "priority": dsa_priority,
            "due_date": due(7),
        },
        {
            "phase_days": 30,
            "week_number": 1,
            "category": "Technical Learning",
            "title": f"Strengthen {top_focus[0]} Fundamentals",
            "description": f"Revise core concepts in {top_focus[0]} based on your lowest benchmark score in the skill analyzer.",
            "priority": "High",
            "due_date": due(10),
        },
        {
            "phase_days": 30,
            "week_number": 2,
            "category": "Technical Learning",
            "title": "SQL Queries, Joins & Indexing Essentials",
            "description": "Practice inner/outer joins, window functions, GROUP BY, and basic query plan optimization.",
            "priority": "Medium",
            "due_date": due(14),
        },
        {
            "phase_days": 30,
            "week_number": 3,
            "category": "Projects",
            "title": "Scope & Architect Your Flagship Portfolio Project",
            "description": f"Define problem statement, database schema, and API endpoints aligned with {target_role}.",
            "priority": proj_priority,
            "due_date": due(21),
        },
        {
            "phase_days": 30,
            "week_number": 4,
            "category": "Resume Preparation",
            "title": "Audit Resume With Quantified Impact Bullets",
            "description": "Convert project descriptions into action-metric-result statements on a clean single-page layout.",
            "priority": "High",
            "due_date": due(28),
        },
        # --- 60-DAY PLAN: Intermediate & Projects ---
        {
            "phase_days": 60,
            "week_number": 5,
            "category": "DSA Practice",
            "title": "Trees, Graphs, BFS/DFS & Heap Mastery",
            "description": "Complete 25 medium problems on binary trees, shortest paths, topological sort, and priority queues.",
            "priority": dsa_priority,
            "due_date": due(35),
        },
        {
            "phase_days": 60,
            "week_number": 6,
            "category": "Projects",
            "title": "Build Core Features & Automated Tests",
            "description": "Implement backend services, frontend integration, input validation, and pytest/unit tests for your project.",
            "priority": proj_priority,
            "due_date": due(42),
        },
        {
            "phase_days": 60,
            "week_number": 7,
            "category": "Technical Learning",
            "title": f"Applied Deep Dive: {top_focus[1]}",
            "description": f"Build mini-labs and flashcards targeting {top_focus[1]} to close your second largest skill gap.",
            "priority": "High",
            "due_date": due(49),
        },
        {
            "phase_days": 60,
            "week_number": 8,
            "category": "Experience",
            "title": "Apply for Internships / Open-Source PRs",
            "description": "Submit targeted applications or ship 2 meaningful open-source pull requests to strengthen practical exposure.",
            "priority": intern_priority,
            "due_date": due(56),
        },
        {
            "phase_days": 60,
            "week_number": 8,
            "category": "Projects",
            "title": "Deploy Project With Live Demo & Documentation",
            "description": "Publish working frontend/backend demo links, architecture diagram, and reproducible setup steps.",
            "priority": proj_priority,
            "due_date": due(60),
        },
        # --- 90-DAY PLAN: Interview Readiness ---
        {
            "phase_days": 90,
            "week_number": 9,
            "category": "DSA Practice",
            "title": "Dynamic Programming & Timed Coding Contests",
            "description": "Attempt 2 weekly timed online assessment simulations and review every missed edge case.",
            "priority": dsa_priority,
            "due_date": due(68),
        },
        {
            "phase_days": 90,
            "week_number": 10,
            "category": "Technical Learning",
            "title": "Core CS & System Design Walkthroughs",
            "description": "Revise OS, DBMS, Computer Networks, OOP design patterns, and API scaling fundamentals.",
            "priority": "Medium",
            "due_date": due(74),
        },
        {
            "phase_days": 90,
            "week_number": 11,
            "category": "Mock Interviews",
            "title": "Complete 3 Full Technical Mock Interviews",
            "description": "Simulate live coding + project deep-dive rounds with peers/mentors and log actionable feedback.",
            "priority": "High",
            "due_date": due(82),
        },
        {
            "phase_days": 90,
            "week_number": 12,
            "category": "Communication Practice",
            "title": "Behavioral STAR Stories & Aptitude Sprint",
            "description": "Rehearse 6 concise STAR stories (leadership, conflict, failure, ownership) and 2 timed aptitude mocks.",
            "priority": comm_priority,
            "due_date": due(87),
        },
        {
            "phase_days": 90,
            "week_number": 12,
            "category": "Mock Interviews",
            "title": "Final Placement Readiness Review",
            "description": "Re-run CampusIQ prediction, verify profile metrics, and finalize company-specific prep notes.",
            "priority": "Medium",
            "due_date": due(90),
        },
    ]

    summary = (
        f"Structured 30/60/90-day preparation plan for {target_role}, prioritized around "
        f"your highest-opportunity areas: {', '.join(top_focus)}."
    )

    return {
        "title": f"90-Day Placement Roadmap — {target_role}",
        "target_role": target_role,
        "focus_areas": top_focus,
        "summary": summary,
        "tasks": tasks,
    }
