"""Short (generated clip) ORM model."""

from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..infrastructure.db.database import Base


class Short(Base):
    """Represents a short clip extracted from a parent video.

    Attributes:
        id: Auto-incrementing primary key.
        video_id: FK to the source video.
        s3_key: Object key of the generated clip in S3.
        title: Auto-generated or user-edited title.
        start_time: Start offset in the source video (seconds).
        end_time: End offset in the source video (seconds).
        duration_seconds: Clip length in whole seconds.
        viral_score: AI-predicted virality score (0–100).
        caption_style: Caption rendering style name.
        status: Processing lifecycle state.
        thumbnail_url: Presigned or CDN URL for the thumbnail.
        created_at: Creation timestamp.
    """

    __tablename__ = "shorts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    video_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("videos.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    s3_key: Mapped[str] = mapped_column(String(1024), nullable=False)
    title: Mapped[str | None] = mapped_column(String(500), nullable=True)
    start_time: Mapped[float] = mapped_column(Float, nullable=False)
    end_time: Mapped[float] = mapped_column(Float, nullable=False)
    duration_seconds: Mapped[int] = mapped_column(Integer, nullable=False)
    viral_score: Mapped[float | None] = mapped_column(Float, nullable=True)
    caption_style: Mapped[str | None] = mapped_column(String(100), nullable=True)
    status: Mapped[str] = mapped_column(
        String(50),
        default="processing",
        server_default="processing",
        nullable=False,
    )
    thumbnail_url: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )

    # ── Relationships ────────────────────────────────────────────
    video = relationship("Video", back_populates="shorts", lazy="selectin")

    def __repr__(self) -> str:
        return (
            f"<Short id={self.id} video_id={self.video_id} "
            f"status={self.status!r}>"
        )
