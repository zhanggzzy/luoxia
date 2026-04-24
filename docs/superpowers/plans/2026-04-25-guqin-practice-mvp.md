# Guqin Practice MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first PWA + FastAPI + SQLite MVP for guqin practice tracking with realtime-assisted recognition, session summary editing, manual backfill, and statistics.

**Architecture:** Use a monorepo with `backend/` (FastAPI + SQLAlchemy + SQLite) and `frontend/` (React + Vite + PWA). Backend owns auth/session/summary/stats APIs and recognition-state flags. Frontend keeps the practice UI minimal: start, pause/end, timer, then summary/edit flow.

**Tech Stack:** Python 3.12, FastAPI, SQLAlchemy, Pydantic, pytest, React, TypeScript, Vite, React Router, TanStack Query, dayjs.

---

## File Structure

- `backend/app/main.py`: FastAPI app bootstrap and router registration
- `backend/app/core/config.py`: settings and environment variables
- `backend/app/db/base.py`: SQLAlchemy engine/session base
- `backend/app/db/models/*.py`: ORM models for user/session/segment/song/summary
- `backend/app/schemas/*.py`: request/response schemas
- `backend/app/api/*.py`: auth/session/stats endpoints
- `backend/app/services/*.py`: business logic (timer/session, summary aggregation, calibration)
- `backend/tests/*.py`: API and service tests
- `frontend/src/main.tsx`: app entry
- `frontend/src/app/routes.tsx`: route definitions
- `frontend/src/features/auth/*`: login screen and API hooks
- `frontend/src/features/practice/*`: minimal timer screen and stop flow
- `frontend/src/features/summary/*`: summary + edit UI
- `frontend/src/features/manual/*`: manual entry form
- `frontend/src/features/stats/*`: calendar/song/session stats + detail entry
- `frontend/src/shared/api/client.ts`: API client wrapper
- `README.md`: setup and run guide

### Task 1: Bootstrap Monorepo Skeleton

**Files:**
- Create: `backend/pyproject.toml`
- Create: `backend/app/main.py`
- Create: `backend/app/__init__.py`
- Create: `backend/tests/test_health.py`
- Create: `frontend/package.json`
- Create: `frontend/index.html`
- Create: `frontend/src/main.tsx`
- Create: `frontend/src/App.tsx`
- Create: `frontend/tsconfig.json`
- Create: `README.md`

- [ ] **Step 1: Write the failing backend health test**

```python
# backend/tests/test_health.py
from fastapi.testclient import TestClient
from app.main import app


def test_health():
    client = TestClient(app)
    resp = client.get('/health')
    assert resp.status_code == 200
    assert resp.json() == {'status': 'ok'}
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend; pytest tests/test_health.py -v`
Expected: FAIL with import or missing route error.

- [ ] **Step 3: Write minimal backend app**

```python
# backend/app/main.py
from fastapi import FastAPI

app = FastAPI(title='Guqin Practice API')


@app.get('/health')
def health() -> dict[str, str]:
    return {'status': 'ok'}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd backend; pytest tests/test_health.py -v`
Expected: PASS

- [ ] **Step 5: Initialize frontend shell**

```tsx
// frontend/src/App.tsx
export default function App() {
  return <div>Guqin Practice</div>;
}
```

- [ ] **Step 6: Commit**

```bash
git add backend frontend README.md
git commit -m "chore: bootstrap backend and frontend skeleton"
```

### Task 2: Implement Database Models and Session Summary Aggregation

**Files:**
- Create: `backend/app/db/base.py`
- Create: `backend/app/db/models/user.py`
- Create: `backend/app/db/models/song.py`
- Create: `backend/app/db/models/practice.py`
- Create: `backend/app/services/summary.py`
- Create: `backend/tests/test_summary_service.py`

- [ ] **Step 1: Write failing summary aggregation test**

```python
def test_merge_same_song_segments_into_summary(summary_service):
    segments = [
        {'song_id': 1, 'seconds': 120, 'round_index': 1},
        {'song_id': 1, 'seconds': 90, 'round_index': 2},
        {'song_id': 2, 'seconds': 80, 'round_index': 1},
    ]
    result = summary_service.aggregate(segments)
    assert result[1]['total_rounds'] == 2
    assert result[1]['total_seconds'] == 210
    assert result[2]['total_rounds'] == 1
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend; pytest tests/test_summary_service.py::test_merge_same_song_segments_into_summary -v`
Expected: FAIL because `summary_service` not implemented.

- [ ] **Step 3: Write summary service and ORM entities**

```python
# backend/app/services/summary.py
from collections import defaultdict


class SummaryService:
    def aggregate(self, segments: list[dict]) -> dict[int, dict]:
        out: dict[int, dict] = defaultdict(lambda: {'total_rounds': 0, 'total_seconds': 0})
        for seg in segments:
            sid = seg['song_id']
            out[sid]['total_rounds'] += 1
            out[sid]['total_seconds'] += seg['seconds']
        return dict(out)
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd backend; pytest tests/test_summary_service.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/app/db backend/app/services/summary.py backend/tests/test_summary_service.py
git commit -m "feat: add core practice models and summary aggregation"
```

### Task 3: Add Phone Login (OTP Mock for MVP)

**Files:**
- Create: `backend/app/api/auth.py`
- Create: `backend/app/services/auth.py`
- Create: `backend/tests/test_auth_api.py`
- Modify: `backend/app/main.py`

- [ ] **Step 1: Write failing auth API test**

```python
def test_sms_login_flow(client):
    send = client.post('/auth/sms/send', json={'phone': '13800138000'})
    assert send.status_code == 200
    login = client.post('/auth/sms/login', json={'phone': '13800138000', 'code': '123456'})
    assert login.status_code == 200
    assert 'access_token' in login.json()
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend; pytest tests/test_auth_api.py::test_sms_login_flow -v`
Expected: FAIL with 404.

- [ ] **Step 3: Implement auth endpoints and service**

```python
# backend/app/api/auth.py
from fastapi import APIRouter

router = APIRouter(prefix='/auth', tags=['auth'])


@router.post('/sms/send')
def send_sms(payload: dict) -> dict:
    return {'sent': True, 'mock_code': '123456'}


@router.post('/sms/login')
def login_sms(payload: dict) -> dict:
    if payload.get('code') != '123456':
        return {'error': 'invalid_code'}
    return {'access_token': 'dev-token', 'token_type': 'bearer'}
```

- [ ] **Step 4: Register router and pass tests**

Run: `cd backend; pytest tests/test_auth_api.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/app/api/auth.py backend/app/services/auth.py backend/app/main.py backend/tests/test_auth_api.py
git commit -m "feat: add sms login endpoints for mvp"
```

### Task 4: Implement Practice Session APIs (start/pause/resume/stop)

**Files:**
- Create: `backend/app/api/sessions.py`
- Create: `backend/app/services/session_manager.py`
- Create: `backend/tests/test_session_api.py`
- Modify: `backend/app/main.py`

- [ ] **Step 1: Write failing session lifecycle test**

```python
def test_session_lifecycle(client):
    started = client.post('/sessions/start', json={'user_id': 1})
    sid = started.json()['id']
    assert started.status_code == 200

    paused = client.post(f'/sessions/{sid}/pause')
    assert paused.json()['status'] == 'paused'

    resumed = client.post(f'/sessions/{sid}/resume')
    assert resumed.json()['status'] == 'active'

    stopped = client.post(f'/sessions/{sid}/stop')
    assert stopped.status_code == 200
    assert 'summary' in stopped.json()
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend; pytest tests/test_session_api.py::test_session_lifecycle -v`
Expected: FAIL with missing routes.

- [ ] **Step 3: Implement session manager minimal logic**

```python
class SessionManager:
    def start(self, user_id: int) -> dict: ...
    def pause(self, session_id: int) -> dict: ...
    def resume(self, session_id: int) -> dict: ...
    def stop(self, session_id: int) -> dict: ...
```

- [ ] **Step 4: Add stop response with immediate summary and <=2s calibration state**

Run: `cd backend; pytest tests/test_session_api.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/app/api/sessions.py backend/app/services/session_manager.py backend/tests/test_session_api.py backend/app/main.py
git commit -m "feat: add practice session lifecycle apis"
```

### Task 5: Summary Read/Edit APIs and Calibration Flags

**Files:**
- Create: `backend/app/services/calibration.py`
- Create: `backend/tests/test_summary_edit_api.py`
- Modify: `backend/app/api/sessions.py`

- [ ] **Step 1: Write failing test for summary edit**

```python
def test_edit_session_summary_updates_aggregate(client):
    patched = client.patch('/sessions/1/summary', json={'songs': [{'song_id': 1, 'total_rounds': 4}]})
    assert patched.status_code == 200
    assert patched.json()['songs'][0]['total_rounds'] == 4
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd backend; pytest tests/test_summary_edit_api.py::test_edit_session_summary_updates_aggregate -v`
Expected: FAIL.

- [ ] **Step 3: Implement GET/PATCH summary endpoints + state transitions**

```python
# recognition_state: ok | pending_calibration | network_issue
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd backend; pytest tests/test_summary_edit_api.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/app/api/sessions.py backend/app/services/calibration.py backend/tests/test_summary_edit_api.py
git commit -m "feat: support summary editing and calibration states"
```

### Task 6: Manual Entry + Stats APIs (calendar, songs, sessions)

**Files:**
- Create: `backend/app/api/stats.py`
- Create: `backend/tests/test_manual_and_stats_api.py`
- Modify: `backend/app/api/sessions.py`
- Modify: `backend/app/main.py`

- [ ] **Step 1: Write failing tests for manual entry and stats**

```python
def test_manual_session_create(client):
    resp = client.post('/sessions/manual', json={
        'user_id': 1,
        'start_time': '2026-04-25T19:00:00+08:00',
        'end_time': '2026-04-25T19:40:00+08:00',
        'songs': [{'song_id': 1, 'total_rounds': 3}],
    })
    assert resp.status_code == 200


def test_stats_endpoints(client):
    assert client.get('/stats/calendar?user_id=1').status_code == 200
    assert client.get('/stats/songs?user_id=1').status_code == 200
    assert client.get('/stats/sessions?user_id=1').status_code == 200
```

- [ ] **Step 2: Run test to verify they fail**

Run: `cd backend; pytest tests/test_manual_and_stats_api.py -v`
Expected: FAIL

- [ ] **Step 3: Implement endpoints and aggregations**

```python
# backend/app/api/stats.py
# return calendar tiles, song totals, session list with recognition_state
```

- [ ] **Step 4: Run test to verify they pass**

Run: `cd backend; pytest tests/test_manual_and_stats_api.py -v`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add backend/app/api/stats.py backend/app/api/sessions.py backend/tests/test_manual_and_stats_api.py backend/app/main.py
git commit -m "feat: add manual entry and stats endpoints"
```

### Task 7: Build Frontend Minimal Practice Flow

**Files:**
- Create: `frontend/src/app/routes.tsx`
- Create: `frontend/src/shared/api/client.ts`
- Create: `frontend/src/features/practice/PracticePage.tsx`
- Create: `frontend/src/features/auth/LoginPage.tsx`
- Modify: `frontend/src/App.tsx`
- Create: `frontend/src/styles.css`

- [ ] **Step 1: Write failing component tests for main CTA flow**

```tsx
it('shows start button then pause/end after start', async () => {
  render(<PracticePage />)
  expect(screen.getByRole('button', { name: '开始练习' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '开始练习' }))
  expect(screen.getByRole('button', { name: '暂停' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '结束' })).toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd frontend; npm test -- PracticePage.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement minimal distraction-free page**

```tsx
// center timer, emphasize CTA, dim secondary actions manual/stats before start
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd frontend; npm test -- PracticePage.test.tsx`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src
git commit -m "feat: implement minimal practice timer ui"
```

### Task 8: Build Summary, Manual, and Stats Pages with Session Replay/Edit

**Files:**
- Create: `frontend/src/features/summary/SummaryPage.tsx`
- Create: `frontend/src/features/manual/ManualEntryPage.tsx`
- Create: `frontend/src/features/stats/StatsPage.tsx`
- Create: `frontend/src/features/stats/SessionDetailPage.tsx`
- Create: `frontend/src/features/stats/components/PracticeCalendar.tsx`
- Modify: `frontend/src/app/routes.tsx`

- [ ] **Step 1: Write failing tests for summary edit + session detail calibration banner**

```tsx
it('allows editing song rounds on summary', async () => {
  render(<SummaryPage />)
  const input = screen.getByLabelText('次数')
  await user.clear(input)
  await user.type(input, '5')
  await user.click(screen.getByRole('button', { name: '保存' }))
  expect(api.patch).toHaveBeenCalled()
})

it('shows calibration hint when recognition_state is pending', () => {
  render(<SessionDetailPage initialState="pending_calibration" />)
  expect(screen.getByText('识别结果待校准')).toBeInTheDocument()
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd frontend; npm test -- SummaryPage.test.tsx SessionDetailPage.test.tsx`
Expected: FAIL

- [ ] **Step 3: Implement pages and integrate backend endpoints**

```tsx
// stats page sections: calendar, songs, sessions list
// session detail page reuses summary-style view and supports edit/save
```

- [ ] **Step 4: Run test to verify it passes**

Run: `cd frontend; npm test`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add frontend/src
git commit -m "feat: add summary manual stats and session replay pages"
```

### Task 9: End-to-End Verification and Docs

**Files:**
- Modify: `README.md`
- Create: `docs/superpowers/runbooks/local-dev.md`

- [ ] **Step 1: Add local run instructions and API walkthrough**

```markdown
1) backend: uvicorn app.main:app --reload
2) frontend: npm run dev
3) test accounts and mock OTP flow
```

- [ ] **Step 2: Run full backend tests**

Run: `cd backend; pytest -v`
Expected: PASS

- [ ] **Step 3: Run full frontend tests and build**

Run: `cd frontend; npm test && npm run build`
Expected: PASS

- [ ] **Step 4: Smoke test key UX**

Run:
- login -> start/pause/end -> summary edit save
- manual entry submit
- stats page -> session detail -> calibration edit

Expected: all flows complete without crashes.

- [ ] **Step 5: Commit**

```bash
git add README.md docs/superpowers/runbooks/local-dev.md
git commit -m "docs: add local runbook and verification notes"
```

## Self-Review

- Spec coverage: all MVP items are mapped to tasks (auth, minimal timer UI, summary edit, manual entry, calendar/song/session stats, session replay + calibration hints).
- Placeholder scan: no TODO/TBD placeholders remain in task steps.
- Type consistency: `recognition_state` values are consistently `ok | pending_calibration | network_issue` in APIs and frontend rendering.
