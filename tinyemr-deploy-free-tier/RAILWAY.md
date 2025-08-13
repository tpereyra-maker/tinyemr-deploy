# Railway (free tier) deploy

## 1) Create a new Railway project
- Go to https://railway.app
- New Project → Provision **PostgreSQL** plugin
- New Service → **Deploy from Repo** (connect your GitHub repo with this monorepo)

## 2) Services
- **backend**: use the included Dockerfile (folder: `backend/`)
  - Variables:
    - `DATABASE_URL` from the PostgreSQL plugin (Railway exposes it as `${{Postgres.DATABASE_URL}}`)
    - `CORS_ORIGINS` = your frontend URL (once deployed) and http://localhost:5173 (for testing)
    - `JWT_SECRET` = generate a strong secret
    - `ADMIN_EMAIL` = your email
    - `ADMIN_PASSWORD` = a strong temporary password (change later)
- **frontend**: use `npm install && npm run build`, serve `dist/`
  - You can deploy as a **Static** service on Railway or any static host.

## 3) Local dev
- Backend: `uvicorn app.main:app --reload` (or `docker compose up` inside `backend/`)
- Frontend: `npm run dev` inside `frontend/` (set `VITE_API_BASE` to your backend URL)
