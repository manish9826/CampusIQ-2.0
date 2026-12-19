# CampusIQ 2.0 — Frontend Application

Standalone **React 18 + Vite 5 + Tailwind CSS + React Three Fiber + Recharts** web client.

## Run Locally (Standalone)

```bash
cd frontend
npm install
npm run dev
```

App URL: `http://localhost:5173`.
During local development, leaving `VITE_API_BASE_URL` empty routes `/api/*` requests through the Vite dev proxy configured in `vite.config.js` to `http://localhost:8000`.

## Environment Configuration

Copy `.env.example` to `.env`:

```env
VITE_API_BASE_URL=https://your-backend-domain.onrender.com
```

All API calls are centralized in `src/services/api.js` using relative `/api/...` paths.

## Build & Test

```bash
npm test
npm run build
npm run preview
```

## Vercel Deployment

1. Import repository in Vercel with **Root Directory** = `frontend`.
2. Framework preset: **Vite** (`npm run build` → `dist`).
3. Set `VITE_API_BASE_URL` to your Render backend URL.
4. `vercel.json` configures SPA fallback rewrites so nested routes never return 404.
