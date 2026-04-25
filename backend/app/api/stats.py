from fastapi import APIRouter

from app.services.session_manager import session_manager

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("/calendar")
def calendar_stats(user_id: int) -> dict:
    return session_manager.calendar_stats(user_id)


@router.get("/songs")
def song_stats(user_id: int) -> dict:
    return session_manager.songs_stats(user_id)


@router.get("/sessions")
def sessions_stats(user_id: int) -> dict:
    return session_manager.sessions_stats(user_id)
