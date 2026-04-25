# Local Development Runbook

## 1. Backend

- `cd backend`
- Install: `python -m pip install -e ".[dev]"`
- Run tests: `python -m pytest -v`
- Start API: `python -m uvicorn app.main:app --reload`

## 2. Frontend

- `cd frontend`
- Install: `npm install`
- Run tests: `npm test`
- Build: `npm run build`
- Dev server: `npm run dev`

## 3. MVP Smoke Flow

1. Login:
   - `POST /auth/sms/send`
   - `POST /auth/sms/login` with code `123456`
2. Practice flow:
   - Start a session from UI
   - Pause/resume once
   - End session and open summary page
3. Summary editing:
   - Edit song rounds
   - Save via `PATCH /sessions/{id}/summary`
4. Manual entry:
   - Submit `POST /sessions/manual`
5. Stats:
   - Check calendar/songs/sessions sections
   - Open session detail and verify calibration hint/edit behavior
