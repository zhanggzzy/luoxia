# Guqin Practice MVP

## Backend

Clean-machine setup and run:

1. Create venv:
   - `python -m venv .venv`
2. Activate venv:
   - PowerShell: `\.venv\Scripts\Activate.ps1`
3. Install backend deps:
   - `cd backend`
   - `python -m pip install -e ".[dev]"`
4. Run all backend tests:
   - `python -m pytest -v`
5. Start API:
   - `python -m uvicorn app.main:app --reload`

## Frontend

1. Install deps:
   - `cd frontend`
   - `npm install`
2. Start app:
   - `npm run dev`
3. Run tests:
   - `npm test`
4. Build:
   - `npm run build`

## Core API Walkthrough

1. `POST /auth/sms/send` and `POST /auth/sms/login`
2. `POST /sessions/start` -> `pause`/`resume` -> `stop`
3. `GET/PATCH /sessions/{id}/summary` for calibration edits
4. `POST /sessions/manual` for manual backfill
5. `GET /stats/calendar`, `GET /stats/songs`, `GET /stats/sessions`
