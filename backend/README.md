# CampusIQ 2.0 — Backend API

Standalone **FastAPI + SQLAlchemy + Pydantic v2 + JWT + Scikit-learn inference** backend.

## Architecture

```text
backend/
├── app/
│   ├── api/        # REST routers (auth, student, predictions, intelligence)
│   ├── core/       # Env config, bcrypt/JWT security, FastAPI dependencies
│   ├── database/   # SQLAlchemy engine, PostgreSQL/SQLite session, migrations
│   ├── models/     # ORM tables (users, profiles, predictions, history, roadmaps)
│   ├── schemas/    # Pydantic v2 validation schemas
│   ├── services/   # ML loader, readiness, skills, roadmap, analytics, assistant, PDF
│   └── main.py     # FastAPI entrypoint (app.main:app)
├── tests/          # Pytest integration & ML artifact test suite
├── .env.example
├── render.yaml
└── requirements.txt
```

## Run Locally (Standalone)

```bash
cd backend
python -m venv venv

# Windows PowerShell:
venv\Scripts\activate
# macOS / Linux:
# source venv/bin/activate

pip install -r requirements.txt
copy .env.example .env

uvicorn app.main:app --reload --port 8000
```

- OpenAPI Docs: `http://localhost:8000/docs`
- Health Check: `http://localhost:8000/api/health` (checks DB connectivity & ML model loading)

> Note: Ensure the ML artifacts exist by running `python -m ml.train` from the repository root once before predicting.

## Run Tests

```bash
cd backend
pytest tests/test_campusiq.py -v
```

## Database Notes

- **Local Development:** SQLite (`sqlite:///./campusiq.db`) with `PRAGMA foreign_keys=ON`.
- **Production (Render):** Managed PostgreSQL via `DATABASE_URL` (`postgres://` URLs are automatically normalized to `postgresql://` for SQLAlchemy 2.x).
- Never rely on ephemeral local SQLite files in Render production containers.
