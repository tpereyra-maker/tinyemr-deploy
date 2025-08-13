

## Render free-tier deploy
- This repo includes a `render.yaml` at the root. Push to GitHub, then:
  - Render → New + → Blueprint → select your repo
  - Render will provision: static frontend, API service, and a free Postgres
- After deploy, update `CORS_ORIGINS` on the API to include the actual frontend URL Render assigns.
- Change `ADMIN_PASSWORD` and `JWT_SECRET` immediately after first login.
