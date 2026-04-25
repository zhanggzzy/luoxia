from datetime import datetime
from fastapi import APIRouter
from pydantic import BaseModel, Field

from app.services.calibration import RecognitionState
from app.services.session_manager import session_manager

router = APIRouter(prefix="/sessions", tags=["sessions"])


class SessionStartRequest(BaseModel):
    user_id: int


class SessionSummarySong(BaseModel):
    song_id: int = Field(ge=1)
    total_rounds: int = Field(ge=1)
    total_seconds: int | None = Field(default=None, ge=0)


class SessionSummaryPatchRequest(BaseModel):
    songs: list[SessionSummarySong]
    recognition_state: RecognitionState | None = None


class ManualSessionCreateRequest(BaseModel):
    user_id: int
    start_time: datetime
    end_time: datetime
    songs: list[SessionSummarySong]


@router.post("/start")
def start_session(payload: SessionStartRequest) -> dict:
    return session_manager.start(payload.user_id)


@router.post("/{session_id}/pause")
def pause_session(session_id: int) -> dict:
    return session_manager.pause(session_id)


@router.post("/{session_id}/resume")
def resume_session(session_id: int) -> dict:
    return session_manager.resume(session_id)


@router.post("/{session_id}/stop")
def stop_session(session_id: int) -> dict:
    return session_manager.stop(session_id)


@router.get("/{session_id}/summary")
def get_session_summary(session_id: int) -> dict:
    return session_manager.get_summary(session_id)


@router.patch("/{session_id}/summary")
def patch_session_summary(session_id: int, payload: SessionSummaryPatchRequest) -> dict:
    songs: list[dict[str, int]] = []
    for song in payload.songs:
        song_item = {"song_id": song.song_id, "total_rounds": song.total_rounds}
        if song.total_seconds is not None:
            song_item["total_seconds"] = song.total_seconds
        songs.append(song_item)
    return session_manager.update_summary(
        session_id=session_id,
        songs=songs,
        recognition_state=payload.recognition_state,
    )


@router.post("/manual")
def create_manual_session(payload: ManualSessionCreateRequest) -> dict:
    songs: list[dict[str, int]] = []
    for song in payload.songs:
        song_item = {"song_id": song.song_id, "total_rounds": song.total_rounds}
        if song.total_seconds is not None:
            song_item["total_seconds"] = song.total_seconds
        songs.append(song_item)
    return session_manager.create_manual_session(
        user_id=payload.user_id,
        start_time=payload.start_time,
        end_time=payload.end_time,
        songs=songs,
    )
