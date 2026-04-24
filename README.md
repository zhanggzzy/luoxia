# Guqin Practice MVP

## Backend

Clean-machine setup and run:

1. Create venv:
   - `python -m venv .venv`
2. Activate venv:
   - PowerShell: `.\.venv\Scripts\Activate.ps1`
3. Install backend deps:
   - `cd backend`
   - `python -m pip install -e ".[dev]"`
4. Run health test:
   - `python -m pytest tests/test_health.py -v`
5. Start API:
   - `python -m uvicorn app.main:app --reload`

## Frontend

- Install deps: `cd frontend; npm install`
- Start app: `cd frontend; npm run dev`
