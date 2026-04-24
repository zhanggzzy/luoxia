from datetime import datetime

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base


class PracticeSession(Base):
    __tablename__ = "practice_sessions"

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id"), index=True)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class PracticeSegment(Base):
    __tablename__ = "practice_segments"
    __table_args__ = (
        CheckConstraint("seconds >= 0", name="ck_practice_segments_seconds_non_negative"),
        CheckConstraint("round_index >= 1", name="ck_practice_segments_round_index_positive"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("practice_sessions.id"), index=True)
    song_id: Mapped[int] = mapped_column(ForeignKey("songs.id"), index=True)
    seconds: Mapped[int] = mapped_column(Integer)
    round_index: Mapped[int] = mapped_column(Integer)


class SessionSummary(Base):
    __tablename__ = "session_summaries"
    __table_args__ = (
        UniqueConstraint("session_id", "song_id", name="uq_session_summaries_session_song"),
        CheckConstraint("total_rounds >= 0", name="ck_session_summaries_total_rounds_non_negative"),
        CheckConstraint("total_seconds >= 0", name="ck_session_summaries_total_seconds_non_negative"),
    )

    id: Mapped[int] = mapped_column(primary_key=True, index=True)
    session_id: Mapped[int] = mapped_column(ForeignKey("practice_sessions.id"), index=True)
    song_id: Mapped[int] = mapped_column(ForeignKey("songs.id"), index=True)
    total_rounds: Mapped[int] = mapped_column(Integer, default=0)
    total_seconds: Mapped[int] = mapped_column(Integer, default=0)
