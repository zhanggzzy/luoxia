from dataclasses import dataclass, field
from datetime import datetime, timezone

from fastapi import HTTPException, status


@dataclass
class SessionRecord:
    id: int
    user_id: int
    status: str
    start_time: datetime
    end_time: datetime | None = None
    summary: dict = field(default_factory=dict)


class SessionManager:
    def __init__(self) -> None:
        self._sessions: dict[int, SessionRecord] = {}
        self._next_id = 1

    def start(self, user_id: int) -> dict:
        session = SessionRecord(
            id=self._next_id,
            user_id=user_id,
            status="active",
            start_time=datetime.now(timezone.utc),
        )
        self._sessions[session.id] = session
        self._next_id += 1
        return {"id": session.id, "status": session.status}

    def pause(self, session_id: int) -> dict:
        session = self._get_session(session_id)
        self._ensure_status(session, expected="active", action="pause")
        session.status = "paused"
        return {"id": session.id, "status": session.status}

    def resume(self, session_id: int) -> dict:
        session = self._get_session(session_id)
        self._ensure_status(session, expected="paused", action="resume")
        session.status = "active"
        return {"id": session.id, "status": session.status}

    def stop(self, session_id: int) -> dict:
        session = self._get_session(session_id)
        if session.status == "finished":
            return {
                "id": session.id,
                "status": session.status,
                "summary": session.summary,
            }
        session.status = "finished"
        session.end_time = datetime.now(timezone.utc)
        session.summary = {
            "recognition_state": "pending_calibration",
            "songs": [],
        }
        return {
            "id": session.id,
            "status": session.status,
            "summary": session.summary,
        }

    def _get_session(self, session_id: int) -> SessionRecord:
        session = self._sessions.get(session_id)
        if session is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail={"code": "SESSION_NOT_FOUND"},
            )
        return session

    def _ensure_status(self, session: SessionRecord, expected: str, action: str) -> None:
        if session.status != expected:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "code": "INVALID_SESSION_STATUS",
                    "expected": expected,
                    "actual": session.status,
                    "action": action,
                },
            )
