from fastapi import APIRouter
from pydantic import BaseModel

from app.services.session_manager import SessionManager

router = APIRouter(prefix="/sessions", tags=["sessions"])
session_manager = SessionManager()


class SessionStartRequest(BaseModel):
    user_id: int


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
