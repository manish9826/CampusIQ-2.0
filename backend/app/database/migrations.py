"""Idempotent schema initialization & versioned migration tracker.

Creates core tables safely on startup and records schema versions in
`schema_migrations`. For large-scale team migrations on PostgreSQL, pair this
with Alembic revisions targeting `app.database.session.Base.metadata`.
"""

from __future__ import annotations

from datetime import datetime, timezone

from sqlalchemy import Column, DateTime, String, text

from app.database.session import Base, engine
from app.models import entities as _entities  # noqa: F401


class SchemaMigration(Base):
    __tablename__ = "schema_migrations"

    version = Column(String(40), primary_key=True)
    description = Column(String(200), nullable=False)
    applied_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


CURRENT_MIGRATIONS = [
    ("001_initial_schema", "Create users, student_profiles, predictions, prediction_history, roadmaps, roadmap_tasks"),
]


def run_migrations() -> list[str]:
    """Ensure all ORM tables exist and record applied migration identifiers."""
    Base.metadata.create_all(bind=engine)
    applied_now: list[str] = []

    with engine.begin() as conn:
        existing = {
            row[0]
            for row in conn.execute(text("SELECT version FROM schema_migrations")).fetchall()
        }
        for version, description in CURRENT_MIGRATIONS:
            if version not in existing:
                conn.execute(
                    text(
                        "INSERT INTO schema_migrations (version, description, applied_at) "
                        "VALUES (:v, :d, :t)"
                    ),
                    {"v": version, "d": description, "t": datetime.now(timezone.utc)},
                )
                applied_now.append(version)

    return applied_now
