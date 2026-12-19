"""SQLAlchemy ORM models for CampusIQ 2.0.

Tables:
  1. users
  2. student_profiles
  3. predictions
  4. prediction_history
  5. roadmaps
  6. roadmap_tasks
"""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship

from app.database.session import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    profile = relationship(
        "StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan"
    )
    predictions = relationship(
        "Prediction", back_populates="user", cascade="all, delete-orphan"
    )
    prediction_history = relationship(
        "PredictionHistory", back_populates="user", cascade="all, delete-orphan"
    )
    roadmaps = relationship(
        "Roadmap", back_populates="user", cascade="all, delete-orphan"
    )


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    # Academic
    college_name = Column(String(180), default="", nullable=False)
    degree = Column(String(80), default="B.Tech", nullable=False)
    branch = Column(String(40), default="CSE", nullable=False)
    graduation_year = Column(Integer, default=2026, nullable=False)
    tenth_percentage = Column(Float, default=80.0, nullable=False)
    twelfth_percentage = Column(Float, default=80.0, nullable=False)
    cgpa = Column(Float, default=7.5, nullable=False)

    # Technical
    programming_languages = Column(String(255), default="Python, JavaScript", nullable=False)
    programming_score = Column(Float, default=65.0, nullable=False)
    dsa_score = Column(Float, default=60.0, nullable=False)
    db_score = Column(Float, default=60.0, nullable=False)
    web_dev_score = Column(Float, default=60.0, nullable=False)
    ai_ml_score = Column(Float, default=50.0, nullable=False)
    projects_count = Column(Integer, default=2, nullable=False)
    certifications_count = Column(Integer, default=1, nullable=False)

    # Professional
    internship_count = Column(Integer, default=1, nullable=False)
    internship_duration_months = Column(Float, default=2.0, nullable=False)
    aptitude_score = Column(Float, default=68.0, nullable=False)
    communication_score = Column(Float, default=70.0, nullable=False)
    extracurricular_score = Column(Float, default=60.0, nullable=False)
    extracurricular_notes = Column(String(300), default="", nullable=False)

    # Preferences
    target_role = Column(String(100), default="Software Development Engineer", nullable=False)
    email_notifications = Column(Boolean, default=True, nullable=False)
    reduced_motion = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="profile")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)

    # Input snapshot stored as JSON for exact reproducibility
    input_features = Column(JSON, nullable=False)

    # Output values from real ML model
    predicted_package_lpa = Column(Float, nullable=False)
    monthly_equivalent_inr = Column(Integer, nullable=False)
    interval_low_lpa = Column(Float, nullable=False)
    interval_high_lpa = Column(Float, nullable=False)
    readiness_score = Column(Float, nullable=False)
    model_name = Column(String(100), nullable=False)
    model_version = Column(String(40), nullable=False)
    is_synthetic_dataset = Column(Boolean, default=True, nullable=False)

    # Explanation payloads
    contributions_json = Column(JSON, default=list, nullable=False)
    recommendations_json = Column(JSON, default=list, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="predictions")
    history_entries = relationship(
        "PredictionHistory", back_populates="prediction", cascade="all, delete-orphan"
    )


class PredictionHistory(Base):
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    prediction_id = Column(
        Integer, ForeignKey("predictions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    student_name = Column(String(120), nullable=False)
    branch = Column(String(40), nullable=False)
    cgpa = Column(Float, nullable=False)
    predicted_package_lpa = Column(Float, nullable=False)
    readiness_score = Column(Float, nullable=False)
    model_version = Column(String(40), nullable=False)
    label = Column(String(120), default="Standard Prediction", nullable=False)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False, index=True)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="prediction_history")
    prediction = relationship("Prediction", back_populates="history_entries")


class Roadmap(Base):
    __tablename__ = "roadmaps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    title = Column(String(160), nullable=False)
    target_role = Column(String(100), default="Software Development Engineer", nullable=False)
    focus_areas_json = Column(JSON, default=list, nullable=False)
    summary = Column(Text, default="", nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    user = relationship("User", back_populates="roadmaps")
    tasks = relationship("RoadmapTask", back_populates="roadmap", cascade="all, delete-orphan")


class RoadmapTask(Base):
    __tablename__ = "roadmap_tasks"

    id = Column(Integer, primary_key=True, index=True)
    roadmap_id = Column(Integer, ForeignKey("roadmaps.id", ondelete="CASCADE"), nullable=False, index=True)
    phase_days = Column(Integer, nullable=False)  # 30, 60, or 90
    week_number = Column(Integer, nullable=False)
    category = Column(String(60), nullable=False)
    title = Column(String(180), nullable=False)
    description = Column(Text, default="", nullable=False)
    priority = Column(String(20), default="Medium", nullable=False)  # High, Medium, Low
    due_date = Column(String(20), nullable=False)
    is_completed = Column(Boolean, default=False, nullable=False)

    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    roadmap = relationship("Roadmap", back_populates="tasks")
