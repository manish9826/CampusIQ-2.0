"""CampusIQ 2.0 FastAPI application entrypoint (`uvicorn app.main:app`)."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api import auth, intelligence, predictions, student
from app.core.config import settings
from app.database.migrations import run_migrations
from app.services.ml_service import get_predictor

logger = logging.getLogger("campusiq")


@asynccontextmanager
async def lifespan(_app: FastAPI):
    try:
        applied = run_migrations()
        if applied:
            logger.info("Applied schema migrations: %s", applied)
    except Exception as exc:
        logger.warning("Database migration warning on startup: %s", exc)

    try:
        pred = get_predictor()
        logger.info("Loaded ML pipeline: %s", pred.metadata.get("selected_model"))
    except FileNotFoundError as exc:
        logger.warning("ML model not found: %s", exc)
    yield


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Standalone REST API for CampusIQ 2.0 — campus placement salary estimation, "
        "skill gap diagnostics, readiness scoring, career roadmaps, and analytics."
    ),
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(student.router, prefix="/api")
app.include_router(predictions.router, prefix="/api")
app.include_router(intelligence.router, prefix="/api")


@app.get("/")
def root():
    return {
        "service": settings.APP_NAME,
        "tagline": "Predict Your Potential. Discover Your Worth.",
        "environment": settings.APP_ENV,
        "docs": "/docs",
        "health": "/api/health",
    }
