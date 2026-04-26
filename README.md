# Guqin Practice MVP

## 一、独立开发环境（推荐）

### 方案 A：Docker（完全隔离，不污染全局）

```powershell
cd D:\Workspace\luoxia\.worktrees\feature-guqin-mvp
docker compose up --build
```

- 前端：`http://localhost:5173`
- 后端：`http://localhost:8000`

### 方案 B：项目内本地环境

#### Backend（项目内 `.venv`）

```powershell
cd D:\Workspace\luoxia\.worktrees\feature-guqin-mvp\backend
.\scripts\bootstrap.ps1
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```

#### Frontend（项目内 `node_modules`）

```powershell
cd D:\Workspace\luoxia\.worktrees\feature-guqin-mvp\frontend
.\scripts\bootstrap.ps1
npm run dev -- --host --port 5173
```

## 二、核心接口

1. `POST /auth/sms/send`、`POST /auth/sms/login`
2. `POST /sessions/start` -> `pause/resume/stop`
3. `GET/PATCH /sessions/{id}/summary`
4. `POST /sessions/manual`
5. `GET /stats/calendar`、`GET /stats/songs`、`GET /stats/sessions`
