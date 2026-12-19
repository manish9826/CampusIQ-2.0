"""Professional Obsidian-Emerald PDF report generator using ReportLab."""

from __future__ import annotations

import io
from datetime import datetime, timezone
from typing import Dict

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

EMERALD = colors.HexColor("#00A87E")
FOREST = colors.HexColor("#123B2C")
GOLD = colors.HexColor("#B5924C")
DARK = colors.HexColor("#0E1511")
MUTED = colors.HexColor("#5B6761")
SURFACE = colors.HexColor("#F2F7F4")
BORDER = colors.HexColor("#CDE2D8")


def generate_prediction_pdf(
    student_name: str,
    email: str,
    college_name: str,
    degree: str,
    prediction_data: Dict,
    readiness_data: Dict,
    skills_data: Dict,
) -> bytes:
    """Build a polished single/two-page PDF salary & placement intelligence report."""
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=18 * mm,
        leftMargin=18 * mm,
        topMargin=16 * mm,
        bottomMargin=16 * mm,
        title=f"CampusIQ 2.0 Report - {student_name}",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CIQTitle", parent=styles["Heading1"], fontSize=20, textColor=DARK, spaceAfter=2
    )
    sub_style = ParagraphStyle(
        "CIQSub", parent=styles["Normal"], fontSize=9.5, textColor=MUTED, spaceAfter=10
    )
    h2_style = ParagraphStyle(
        "CIQH2", parent=styles["Heading2"], fontSize=12.5, textColor=FOREST, spaceBefore=12, spaceAfter=5
    )
    body_style = ParagraphStyle(
        "CIQBody", parent=styles["Normal"], fontSize=9, leading=13, textColor=DARK
    )
    disclaimer_style = ParagraphStyle(
        "CIQDisclaimer", parent=styles["Normal"], fontSize=7.8, leading=11, textColor=MUTED
    )

    story = []

    # Header Banner
    banner_table = Table(
        [
            [
                Paragraph("<font color='#00C897'><b>CAMPUSIQ 2.0</b></font>  |  Placement Intelligence Report", ParagraphStyle("Banner", fontSize=13, textColor=colors.white)),
                Paragraph(f"Report #{prediction_data['id']}  •  {datetime.now(timezone.utc).strftime('%Y-%m-%d')}", ParagraphStyle("BannerR", fontSize=8.5, textColor=colors.HexColor("#D6B779"), alignment=2)),
            ]
        ],
        colWidths=[118 * mm, 56 * mm],
    )
    banner_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), DARK),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ]
        )
    )
    story.append(banner_table)
    story.append(Spacer(1, 10))

    # Student Meta
    features = prediction_data.get("input_features", {})
    story.append(Paragraph(student_name, title_style))
    story.append(
        Paragraph(
            f"{email}  •  {college_name or 'Institution N/A'}  •  {degree} ({features.get('branch', '-')}, Class of {features.get('graduation_year', '-')})",
            sub_style,
        )
    )

    # KPI Hero Table
    pred_lpa = prediction_data["predicted_package_lpa"]
    low_lpa = prediction_data["interval_low_lpa"]
    high_lpa = prediction_data["interval_high_lpa"]
    monthly = prediction_data["monthly_equivalent_inr"]
    kpi = Table(
        [
            ["ESTIMATED ANNUAL PACKAGE", "APPROX. RESIDUAL BAND", "MONTHLY EQUIVALENT", "READINESS INDICATOR"],
            [
                f"INR {pred_lpa:.2f} LPA",
                f"INR {low_lpa:.2f} – {high_lpa:.2f} LPA",
                f"INR {monthly:,.0f} / mo",
                f"{readiness_data['overall_score']:.1f} / 100",
            ],
        ],
        colWidths=[46 * mm, 48 * mm, 42 * mm, 38 * mm],
    )
    kpi.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#A5F3D0")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 7),
                ("BACKGROUND", (0, 1), (-1, 1), SURFACE),
                ("TEXTCOLOR", (0, 1), (0, 1), GOLD),
                ("TEXTCOLOR", (1, 1), (-1, 1), DARK),
                ("FONTNAME", (0, 1), (-1, 1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 1), (-1, 1), 11),
                ("BOX", (0, 0), (-1, -1), 0.75, BORDER),
                ("INNERGRID", (0, 0), (-1, -1), 0.5, BORDER),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    story.append(kpi)
    story.append(Spacer(1, 8))

    # Academic & Technical Summary
    story.append(Paragraph("Academic & Profile Snapshot", h2_style))
    acad_data = [
        ["Metric", "Value", "Metric", "Value"],
        ["10th Percentage", f"{features.get('tenth_percentage', '-')}%", "12th Percentage", f"{features.get('twelfth_percentage', '-')}%"],
        ["Graduation CGPA", f"{features.get('cgpa', '-')}/10", "Engineering Branch", str(features.get("branch", "-"))],
        ["Projects Count", str(features.get("projects_count", "-")), "Certifications", str(features.get("certifications_count", "-"))],
        ["Internships", f"{features.get('internship_count', 0)} ({features.get('internship_duration_months', 0)} mo)", "Extracurriculars", f"{features.get('extracurricular_score', '-')}/100"],
    ]
    acad_table = Table(acad_data, colWidths=[40 * mm, 47 * mm, 40 * mm, 47 * mm])
    acad_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), SURFACE),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("TEXTCOLOR", (0, 0), (-1, -1), DARK),
                ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    story.append(acad_table)

    # Skills Analysis
    story.append(Paragraph("Technical & Readiness Skill Breakdown", h2_style))
    skill_rows = [["Skill Area", "Score", "Benchmark", "Status"]]
    for s in skills_data.get("skills", []):
        skill_rows.append([s["label"], f"{s['score']:.1f}", f"{s['target']}", s["level"]])
    skill_table = Table(skill_rows, colWidths=[72 * mm, 30 * mm, 30 * mm, 42 * mm])
    skill_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), FOREST),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8.5),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, SURFACE]),
                ("GRID", (0, 0), (-1, -1), 0.4, BORDER),
                ("ALIGN", (1, 0), (-1, -1), "CENTER"),
                ("TOPPADDING", (0, 0), (-1, -1), 4.5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4.5),
            ]
        )
    )
    story.append(skill_table)

    # Recommendations
    story.append(Paragraph("Personalized Action Recommendations", h2_style))
    for rec in prediction_data.get("recommendations", [])[:5]:
        story.append(Paragraph(f"• {rec}", body_style))
        story.append(Spacer(1, 2))

    # ML Model Information
    story.append(Paragraph("Machine Learning Model Metadata", h2_style))
    metrics = prediction_data.get("model_metrics", {})
    model_info = (
        f"<b>Algorithm:</b> {prediction_data.get('model_name', 'N/A')}  |  "
        f"<b>Version:</b> {prediction_data.get('model_version', 'N/A')}<br/>"
        f"<b>Test Metrics:</b> R² = {metrics.get('r2', 'N/A')}  •  "
        f"RMSE = {metrics.get('rmse', 'N/A')} LPA  •  "
        f"MAE = {metrics.get('mae', 'N/A')} LPA<br/>"
        f"<b>Dataset Disclosure:</b> "
        f"{'SYNTHETIC DEMONSTRATION DATA (not real college placement outcomes).' if prediction_data.get('is_synthetic_dataset') else 'Custom supplied dataset.'}"
    )
    story.append(Paragraph(model_info, body_style))

    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.6, color=BORDER))
    story.append(Spacer(1, 5))
    story.append(
        Paragraph(
            "<b>Important Limitations & Disclaimer:</b> CampusIQ 2.0 estimates are generated by a supervised regression model "
            "and transparent rubric scoring. They do NOT represent a guaranteed salary, job offer, or verified probability of placement. "
            "Metrics achieved on synthetic demonstration data do not represent real-world hiring accuracy.",
            disclaimer_style,
        )
    )

    doc.build(story)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
