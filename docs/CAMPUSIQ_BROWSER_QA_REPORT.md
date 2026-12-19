# CampusIQ 2.0 — Browser QA Report

**Date:** 2026-12-19  
**Tooling:** Playwright (`@playwright/test`) + Chromium (`161.0.8219.4`)  
**Servers:** Live `uvicorn app.main:app` (`127.0.0.1:8000`) + `vite` (`127.0.0.1:5173`)

---

## Execution Summary

- **Total Playwright Projects Executed:** **3** (`desktop`, `tablet`, `mobile`)
- **Passed:** **3** (`100%`)
- **Failed:** **0**
- **Duration:** `1.0m` (`desktop`: `16.1s`, `tablet`: `8.9s`, `mobile`: `7.9s`)
- **JavaScript Console Errors:** `0` across all 3 viewports
- **Failed Critical Network Requests (`5xx`):** `0` across all 3 viewports

---

## Viewport Results

| Viewport | Dimensions | Status | Overflow Check | Duration |
| --- | --- | :---: | :---: | :---: |
| Desktop | `1440 × 900` | **PASS** | `<= 2px` on all routes | `16.1s` |
| Tablet | `768 × 1024` | **PASS** | `<= 2px` on all routes | `8.9s` |
| Mobile | `390 × 844` | **PASS** | `<= 2px` on all routes | `7.9s` |

---

## Routes Verified (All 18 Routes)

1. `/` (Landing Page & 3D Hero)
2. `/about` (About Project)
3. `/contact` (Contact Form)
4. `/nonexistent-qa-route` (Custom 404 Page)
5. `/login` (Login Form)
6. `/register` (Registration & Redirect)
7. `/dashboard` (Student Dashboard & Charts)
8. `/predict` (4-Step Salary Prediction Wizard)
9. `/results/:id` (Prediction Results & PDF Download Button)
10. `/history` (Prediction History)
11. `/insights` (Company & Industry Insights)
12. `/analytics` (Analytics Center)
13. `/skills` (Skill Gap Analyzer)
14. `/readiness` (Placement Readiness)
15. `/roadmap` (30/60/90-Day Career Roadmap Generation)
16. `/simulator` (What-If Salary Simulator)
17. `/profile` (Student Profile)
18. `/settings` (Settings)

---

## Bug Found & Fixed During Browser QA

- **Tablet Horizontal Overflow (`6px`) on Landing Page:** Fixed by adding `overflow-x: hidden;` to `html` in `frontend/src/styles/index.css`. Re-tested and verified passing on all 3 viewports.

---

## Screenshots Location

Saved in `frontend/e2e/screenshots/`:
- `frontend/e2e/screenshots/desktop/` (`01-landing.png`, `02-dashboard.png`, `03-result.png`, `04-analytics.png`)
- `frontend/e2e/screenshots/tablet/` (`01-landing.png`, `02-dashboard.png`, `03-result.png`, `04-analytics.png`)
- `frontend/e2e/screenshots/mobile/` (`01-landing.png`, `02-dashboard.png`, `03-result.png`, `04-analytics.png`)

---

## Remaining Issues

- **Live Cloud Deployment:** Not executed (no `.git` repo or Vercel/Render credentials in this environment).
- **Synthetic Dataset:** Model uses synthetic demonstration data (`dataset/campus_placement_synthetic.csv`).
