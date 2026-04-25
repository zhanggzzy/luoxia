from dataclasses import dataclass, field
from datetime import datetime, timezone

from fastapi import HTTPException, status

from app.services.calibration import CalibrationService, RecognitionState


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
        self._calibration_service = CalibrationService()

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

    def get_summary(self, session_id: int) -> dict:
        session = self._get_session(session_id)
        if not session.summary:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"code": "SUMMARY_NOT_READY"},
            )
        return session.summary

    def update_summary(
        self,
        session_id: int,
        songs: list[dict[str, int]],
        recognition_state: RecognitionState | None,
    ) -> dict:
        session = self._get_session(session_id)
        if not session.summary:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={"code": "SUMMARY_NOT_READY"},
            )

        current_state = session.summary.get("recognition_state", "pending_calibration")
        try:
            next_state = self._calibration_service.resolve_state_after_summary_edit(
                current_state=current_state,
                requested_state=recognition_state,
            )
        except ValueError as exc:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail={
                    "code": "INVALID_STORED_RECOGNITION_STATE",
                    "message": str(exc),
                },
            ) from exc

        session.summary = {
            "recognition_state": next_state,
            "songs": songs,
        }
        return session.summary

    def create_manual_session(
        self,
        user_id: int,
        start_time: datetime,
        end_time: datetime,
        songs: list[dict[str, int]],
    ) -> dict:
        start_normalized, end_normalized = self._normalize_manual_times(start_time, end_time)

        session = SessionRecord(
            id=self._next_id,
            user_id=user_id,
            status="finished",
            start_time=start_normalized,
            end_time=end_normalized,
            summary={
                "recognition_state": "ok",
                "songs": songs,
            },
        )
        self._sessions[session.id] = session
        self._next_id += 1
        return {"id": session.id, "status": session.status, "summary": session.summary}

    def calendar_stats(self, user_id: int) -> dict:
        by_day: dict[str, dict[str, int | str]] = {}
        for session in self.list_finished_by_user(user_id):
            day = session.start_time.date().isoformat()
            total_seconds = self._session_seconds(session)
            day_entry = by_day.setdefault(
                day,
                {"date": day, "session_count": 0, "total_seconds": 0},
            )
            day_entry["session_count"] = int(day_entry["session_count"]) + 1
            day_entry["total_seconds"] = int(day_entry["total_seconds"]) + total_seconds
        days = [by_day[key] for key in sorted(by_day.keys())]
        return {"user_id": user_id, "days": days}

    def songs_stats(self, user_id: int) -> dict:
        by_song: dict[int, dict[str, int]] = {}
        for session in self.list_finished_by_user(user_id):
            for song in session.summary.get("songs", []):
                song_id = int(song["song_id"])
                song_entry = by_song.setdefault(
                    song_id,
                    {"song_id": song_id, "total_rounds": 0, "total_seconds": 0},
                )
                song_entry["total_rounds"] += int(song["total_rounds"])
                song_entry["total_seconds"] += int(song.get("total_seconds", 0))
        songs = [by_song[key] for key in sorted(by_song.keys())]
        return {"user_id": user_id, "songs": songs}

    def sessions_stats(self, user_id: int) -> dict:
        sessions: list[dict] = []
        for session in self.list_finished_by_user(user_id):
            sessions.append(
                {
                    "id": session.id,
                    "status": session.status,
                    "start_time": session.start_time.isoformat(),
                    "end_time": session.end_time.isoformat() if session.end_time else None,
                    "total_seconds": self._session_seconds(session),
                    "recognition_state": session.summary.get("recognition_state"),
                    "songs": session.summary.get("songs", []),
                }
            )
        return {"user_id": user_id, "sessions": sessions}

    def list_finished_by_user(self, user_id: int) -> list[SessionRecord]:
        return [
            session
            for session in sorted(self._sessions.values(), key=lambda s: s.id)
            if session.user_id == user_id and session.status == "finished"
        ]

    def reset(self) -> None:
        self._sessions = {}
        self._next_id = 1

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

    def _normalize_manual_times(
        self, start_time: datetime, end_time: datetime
    ) -> tuple[datetime, datetime]:
        start_offset = start_time.utcoffset() if start_time.tzinfo else None
        end_offset = end_time.utcoffset() if end_time.tzinfo else None
        if start_offset is None or end_offset is None:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail={"code": "INVALID_TIMEZONE"},
            )
        if start_offset != end_offset:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail={"code": "INVALID_TIMEZONE"},
            )

        start_normalized = start_time.astimezone(timezone.utc)
        end_normalized = end_time.astimezone(timezone.utc)
        if end_normalized <= start_normalized:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
                detail={"code": "INVALID_TIME_RANGE"},
            )
        return start_normalized, end_normalized

    def _session_seconds(self, session: SessionRecord) -> int:
        if session.end_time is None:
            return 0
        delta = session.end_time - session.start_time
        return max(int(delta.total_seconds()), 0)


session_manager = SessionManager()
