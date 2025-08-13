# TinyEMR Prototype v4 — Frontend with Login (JWT)

## Setup
1) Run the **backend-auth** server (see its README). Ensure `.env` has admin bootstrap.
2) In this folder:
```bash
npm install
cp .env.example .env   # adjust VITE_API_BASE if needed
npm run dev
```
3) Login with your bootstrap admin:
   - Email: from backend `.env` ADMIN_EMAIL (currently tpereyra@gmail.com)
   - Password: from backend `.env` ADMIN_PASSWORD (default ChangeMe!123 — change this ASAP)

## Notes
- Token is stored in `localStorage` as `tinyemr_token`.
- Click **Sign Out** in the top bar to clear the token.
