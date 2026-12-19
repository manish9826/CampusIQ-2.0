# CampusIQ 2.0 — AI-Powered Campus Placement Intelligence Platform

> **"Predict Your Potential. Discover Your Worth."**

CampusIQ 2.0 is a full-stack Machine Learning web application that helps college students estimate their expected campus placement salary package (INR LPA), analyze skill gaps, evaluate placement readiness, simulate hypothetical profile improvements, generate 30/60/90-day career roadmaps, and export professional PDF reports.

---

## Table of Contents

1. [Problem Statement & Objectives](#problem-statement--objectives)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [System Architecture](#system-architecture)
5. [Machine Learning Methodology](#machine-learning-methodology)
6. [Dataset Provenance & Disclosure](#dataset-provenance--disclosure)
7. [Offline Evaluation Reports](#offline-evaluation-reports)
8. [Local Setup & Execution](#local-setup--execution)
9. [Running Tests](#running-tests)
10. [API Reference](#api-reference)
11. [Deployment (Vercel & Render)](#deployment-vercel--render)
12. [Limitations & Future Scope](#limitations--future-scope)

---

## Problem Statement & Objectives

Students preparing for campus placements rarely have a unified, transparent tool connecting their academic profile, DSA/technical skill levels, projects, internships, and soft skills to realistic salary estimation and structured preparation steps.

**CampusIQ 2.0 objectives:**
- Build a genuine, leakage-free supervised ML regression pipeline served via FastAPI.
- Pair salary estimation with transparent feature-contribution explanations.
- Deliver actionable Skill Gap Analysis, weighted Placement Readiness indicators, a What-If Salary Simulator, and persisted 30/60/90-day Roadmaps.
- Present everything through the **Obsidian Emerald** design system featuring an interactive lazy-loaded **Three.js / React Three Fiber** 3D landing experience.

---

## Key Features

- **Landing Page with 3D Holographic AI Sphere:** Interactive emerald wireframe sphere, dark metallic core, gold orbital rings, animated particles, mouse parallax, graceful fallback, and `prefers-reduced-motion` support.
- **Secure Authentication:** Registration, login, logout, `bcrypt` password hashing, JWT Bearer auth, and protected routes/APIs.
- **4-Step Salary Prediction Wizard:** Validates CGPA (0–10), percentages (0–100), internship consistency, counts, and review screen before calling the ML backend.
- **Prediction Results & PDF Reports:** Animated salary counter, emerald circular readiness gauge, residual-based interval band, baseline feature-contribution chart, and downloadable **ReportLab PDF** report.
- **What-If Salary Simulator:** Real-time comparison of hypothetical profile tweaks against your baseline using the actual trained ML pipeline.
- **Skill Gap Analyzer:** Radar chart, level badges, recommended technologies, and practical project ideas.
- **Placement Readiness Analyzer:** Transparent configurable weighted rubric (0–100) with explicit disclaimer that it is an indicator, not a placement probability.
- **Career Roadmap Generator:** Persisted 30/60/90-day plans with weekly tasks, priorities, due dates, and completion tracking.
- **Analytics Center (8 Charts):** CGPA vs Salary scatter, Internships vs Salary, Projects vs Salary, Branch comparison, Technical Skill bands, Salary distribution, Model evaluation comparison, and Permutation feature importance.
- **Prediction History:** Search, branch filter, sort, side-by-side comparison modal, detail view, and authorized delete.
- **AI Placement Assistant:** Optional backend LLM integration (`LLM_PROVIDER` + `LLM_API_KEY`); runs in clearly labelled **Rule-Based Demo Mode** when no key is configured.
- **17+ Routes:** Landing, Login, Register, Dashboard, Predict, Results, Skill Analyzer, Readiness, Roadmap, Company Insights, Analytics, Simulator, History, Profile, Settings, About, Contact, and custom 404.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3.4, React Router 6, Framer Motion, Lucide React, Recharts |
| **3D Experience** | Three.js, React Three Fiber, `@react-three/drei`, GSAP |
| **Backend** | Python, FastAPI, Pydantic v2, SQLAlchemy 2, bcrypt, PyJWT, ReportLab |
| **Machine Learning** | Pandas, NumPy, Scikit-learn, Joblib, Matplotlib & Seaborn (offline analysis) |
| **Database** | SQLite (development default) / PostgreSQL (production upgrade path via `DATABASE_URL`) |
| **Testing** | Pytest, FastAPI TestClient, Vitest, React Testing Library |

---

## System Architecture

```text
├── frontend/          # React + Vite + Tailwind + R3F + Recharts
│   └── src/
│       ├── animations/   # Framer Motion variants & AnimatedCounter
│       ├── charts/       # Obsidian Emerald Recharts theme & tooltips
│       ├── components/   # Reusable UI primitives, AssistantWidget, ProtectedRoute
│       ├── context/      # AuthContext, ToastContext
│       ├── hooks/        # usePrefersReducedMotion
│       ├── layouts/      # PublicLayout, DashboardLayout
│       ├── pages/        # All 18 pages (including Simulator)
│       ├── services/     # API client wrapper
│       ├── styles/       # Obsidian Emerald design tokens
│       ├── test/         # Vitest setup & tests
│       └── three/        # Lazy-loaded 3D scene & fallback
├── backend/
│   ├── api/           # REST routers (auth, student, predictions, intelligence)
│   ├── core/          # Config, security (bcrypt/JWT), FastAPI deps
│   ├── database/      # SQLAlchemy engine & session
│   ├── models/        # 6 relational ORM tables
│   ├── schemas/       # Pydantic v2 validation schemas
│   └── services/      # ML loader, readiness, skills, roadmap, analytics, assistant, PDF
├── ml/                # Shared schema, dataset generator, preprocessing, train, predict, eval
├── dataset/           # Synthetic demo CSV, CSV template, disclosure README
├── trained_models/    # Persisted joblib pipeline & model_metadata.json
├── reports/           # Generated offline Matplotlib/Seaborn PNG plots
└── tests/             # Pytest integration & ML unit suite
```

### Database Tables (SQLAlchemy ORM)
1. `users`
2. `student_profiles`
3. `predictions`
4. `prediction_history`
5. `roadmaps`
6. `roadmap_tasks`

---

## Machine Learning Methodology

All feature engineering (`PlacementFeatureEngineer`), missing-value imputation, scaling, one-hot encoding, and regression estimation are combined inside a single reproducible **Scikit-learn `Pipeline`** persisted via `joblib` to eliminate data leakage and train/serve skew.

### Evaluation Results (Synthetic Demonstration Dataset)

> **Important:** The metrics below were measured on the **synthetic demonstration dataset** (`n = 1,200` cleaned rows: 960 train / 240 test; 5 duplicates removed, 19 missing values imputed inside the pipeline). They **do NOT** represent real-world placement prediction accuracy.

| Model | 5-Fold CV R² | 5-Fold CV RMSE (LPA) | Held-Out Test R² | Test RMSE (LPA) | Test MAE (LPA) | Selected |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Linear Regression | 0.9170 (±0.0054) | 1.5962 | 0.9167 | 1.5937 | 1.2493 | — |
| Random Forest Regressor | 0.8789 (±0.0140) | 1.9240 | 0.8849 | 1.8730 | 1.3752 | — |
| **Gradient Boosting Regressor** | **0.9188 (±0.0068)** | **1.5772** | **0.9250** | **1.5121** | **1.1862** | **Yes** |

Selection rule: **lowest 5-fold cross-validation RMSE on the training split** (no test-set snooping).

---

## Dataset Provenance & Disclosure

- `dataset/campus_placement_synthetic.csv` is **synthetically generated** by `ml/generate_dataset.py` for development and demonstration.
- To train on a documented, legally usable real-world dataset conforming to `dataset/dataset_template.csv`:
  ```bash
  python -m ml.train --dataset path/to/real_dataset.csv --real-dataset
  ```

---

## Offline Evaluation Reports

Running `python -m ml.train` generates 5 analysis plots in `reports/`:
- `reports/salary_distribution.png`
- `reports/model_comparison.png`
- `reports/feature_importance.png`
- `reports/residuals_analysis.png`
- `reports/correlation_heatmap.png`

---

## Local Setup & Execution

### 1. Backend & ML Setup

```bash
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r backend/requirements.txt
copy .env.example .env

# Generate dataset & train ML pipeline (creates trained_models/ & reports/)
python -m ml.generate_dataset --rows 1200
python -m ml.train

# Start FastAPI server
uvicorn backend.main:app --reload --port 8000
```

Interactive OpenAPI docs: `http://localhost:8000/docs`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173` (Vite proxies `/api` to `http://localhost:8000` during local dev).

---

## Running Tests

```bash
# Backend + ML + API integration tests (Pytest)
python -m pytest tests/test_campusiq.py -v

# Frontend component tests & production build
cd frontend
npm test
npm run build
```

---

## API Reference

| Group | Method | Endpoint | Auth | Description |
| --- | --- | --- | --- | --- |
| System | `GET` | `/api/health` | Public | Health, model load state, assistant mode |
| Auth | `POST` | `/api/auth/register` | Public | Register student + create profile |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate & issue JWT |
| Auth | `GET` | `/api/auth/me` | JWT | Current user & profile |
| Student | `GET` / `PUT` | `/api/student/profile` | JWT | Read / update student profile |
| Dashboard | `GET` | `/api/dashboard/summary` | JWT | Aggregated dashboard KPIs & charts |
| Prediction | `POST` | `/api/predict` | JWT | Run ML prediction & persist record |
| Prediction | `GET` | `/api/predictions/history` | JWT | Search, filter, sort history |
| Prediction | `GET` / `DELETE` | `/api/predictions/{id}` | JWT | Retrieve detail or delete |
| Report | `GET` | `/api/predictions/{id}/report` | JWT | Download branded PDF report |
| Analytics | `GET` | `/api/analytics` | Public | Dataset aggregations (`?branch=...`) |
| Insights | `GET` | `/api/insights` | Public | Industry roles & branch benchmarks |
| ML Model | `GET` | `/api/model/metrics` | Public | CV & held-out test metrics |
| ML Model | `GET` | `/api/model/feature-importance` | Public | Permutation feature importances |
| Skills | `POST` | `/api/skills/analyze` | Public | Skill gap analysis |
| Readiness | `POST` | `/api/readiness/analyze` | Public | Weighted readiness indicator |
| Simulator | `POST` | `/api/simulator/predict` | JWT | What-If hypothetical ML comparison |
| Roadmap | `GET` | `/api/roadmap` | JWT | Fetch active 30/60/90-day roadmap |
| Roadmap | `POST` | `/api/roadmap/generate` | JWT | Generate personalized roadmap |
| Roadmap | `PUT` | `/api/roadmap/tasks/{id}` | JWT | Toggle task completion |
| Assistant | `POST` | `/api/assistant/chat` | JWT | LLM or clearly-labelled rule-based demo |
| Contact | `POST` | `/api/contact` | Public | Validated inquiry acknowledgement |

---

## Deployment (Vercel & Render)

### Backend on Render
1. Push repository to GitHub.
2. Create a new **Web Service** on Render (or deploy directly via `render.yaml`).
3. Build command: `pip install -r backend/requirements.txt && python -m ml.train`
4. Start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
5. Set environment variables: `APP_ENV=production`, `SECRET_KEY` (generated), `ALLOWED_ORIGINS` (your Vercel URL), and `DATABASE_URL` (PostgreSQL connection string recommended for persistent storage across redeploys).

### Frontend on Vercel
1. Import the repository with **Root Directory** set to `frontend`.
2. Framework preset: **Vite** (`npm run build`, output `dist`).
3. SPA routing is preconfigured via `frontend/vercel.json`.
4. Set environment variable: `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`.

---

## Screenshots

Add screenshots of your running deployment here:
- Landing Page (3D Obsidian Emerald Hero)
- Student Dashboard & KPI Overview
- 4-Step Salary Prediction Form
- Prediction Result & Feature Contributions
- Analytics Center & What-If Simulator
- 30/60/90-Day Career Roadmap

---

## Limitations & Future Scope

- **Synthetic Data:** Bundled dataset is synthetic; replace with audited real campus placement records before using estimates for career advising.
- **No Guarantees:** Neither salary estimates nor readiness indicators guarantee job offers or compensation.
- **Future Scope:** Real institutional dataset connectors, resume PDF parsing & ATS scoring, PostgreSQL multi-tenant college admin portal, SMTP email notifications, and live cohort placement tracking.
