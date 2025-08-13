# TinyEMR Backend with Auth (FastAPI + SQLModel + Argon2 + JWT)

## Endpoints
- `POST /auth/login` — returns `access_token`
- `POST /auth/register` — create user (basic)
- Patients & Visits routes now require `Authorization: Bearer <token>`

## Bootstrap admin
Copy `.env.example` to `.env` and set `ADMIN_EMAIL` and `ADMIN_PASSWORD`. User will be created on startup.

## Run (local)
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

## Run (Docker)
```bash
cp .env.example .env
docker compose up --build
```

## Notes
- Change `JWT_SECRET` before deploying.
- For Postgres, set `DATABASE_URL=postgresql+psycopg://postgres:postgres@db:5432/tinyemr`.
