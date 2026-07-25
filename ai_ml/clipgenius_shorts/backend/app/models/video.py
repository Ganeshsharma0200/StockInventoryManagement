"""Video ORM model."""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..infrastructure.db.database import Base


class Video(Base):
    """Represents an uploaded video file.

    Attributes:
        id: Auto-incrementing primary key.
        user_id: FK to the owning user.
        title: User-provided title.
        s3_key: Object key in S3.
        status: Processing lifecycle state.
        duration_seconds: Length of the video in seconds.
        transcript: Full transcription text.
        error_message: Error details if processing failed.
        created_at: Upload timestamp.
        updated_at: Last status change timestamp.
    """

    __tablename__ = "videos"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    user_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    s3_key: Mapped[str] = mapped_column(String(1024), nullable=False)
    status: Mapped[str] = mapped_column(
        String(50),
        default="uploading",
        server_default="uploading",
        nullable=False,
    )
    duration_seconds: Mapped[int | None] = mapped_column(Integer, nullable=True)
    transcript: Mapped[str | None] = mapped_column(Text, nullable=True)
    error_message: Mapped[str | None] = mapped_column(String(1024), nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
    )
    updated_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        onupdate=func.now(),
        nullable=True,
    )

    # ── Relationships ────────────────────────────────────────────
    user = relationship("User", back_populates="videos", lazy="selectin")
    shorts = relationship("Short", back_populates="video", cascade="all, delete-orphan", lazy="selectin")

    def __repr__(self) -> str:
        return f"<Video id={self.id} title={self.title!r} status={self.status!r}>"
