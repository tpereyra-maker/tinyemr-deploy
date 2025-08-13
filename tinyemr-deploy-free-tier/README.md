# TinyEMR — Free-tier Deploy Bundle (Render + Railway)

This folder is a **monorepo** with:
- `frontend/` (Vite React, JWT login)
- `backend/` (FastAPI + SQLModel + Argon2 + JWT, seeded admin)

## One-click path (Render Blueprint)
1) Push this folder to a **new GitHub repo**.
2) Go to https://render.com → **New +** → **Blueprint** → select your repo.
3) Render reads `render.yaml` and spins up **frontend**, **api**, and **Postgres (free)**.
4) Once deployed, open the API service → Environment → set `CORS_ORIGINS` to your actual frontend URL if different.
5) Log in:
   - Email: ADMIN_EMAIL (default `tpereyra@gmail.com` — change in Render env vars)
   - Password: ADMIN_PASSWORD (default `ChangeMe!123` — change immediately)
6) In `frontend/.env`, set:
   - For same-domain proxy (`/api`): `VITE_API_BASE=/api`
   - Or set to your API URL (e.g., `https://tinyemr-api.onrender.com`)

## Railway (free)
- See `RAILWAY.md` for manual steps.

## Local dev
- Backend: `uvicorn app.main:app --reload` (or `docker compose up` in `/backend`)
- Frontend: `npm run dev` in `/frontend` (set `VITE_API_BASE` in `.env`)

### Security & HIPAA Considerations
- Free tiers are fine for **testing without real PHI**.
- Before any PHI: move to a HIPAA-capable host with a **BAA**, enable daily **encrypted backups**, rotate `JWT_SECRET`, and enforce **TLS** + strong password policies.
