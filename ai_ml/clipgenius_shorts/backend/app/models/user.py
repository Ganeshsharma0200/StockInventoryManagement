"""User ORM model."""

from datetime import datetime

from sqlalchemy import DateTime, Integer, String, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from ..infrastructure.db.database import Base


class User(Base):
    """Represents a registered user of the platform.

    Attributes:
        id: Auto-incrementing primary key.
        name: Display name (nullable).
        email: Unique email address.
        avatar_url: URL of the user's profile picture.
        google_id: Google OAuth subject identifier.
        plan: Subscription tier – ``free``, ``pro``, or ``business``.
        videos_used_this_month: Counter for monthly usage quota.
        created_at: Timestamp of account creation.
        updated_at: Timestamp of last profile update.
    """

    __tablename__ = "users"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str | None] = mapped_column(String(255), nullable=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, nullable=False, index=True)
    avatar_url: Mapped[str | None] = mapped_column(String(512), nullable=True)
    google_id: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True, index=True)
    hashed_password: Mapped[str | None] = mapped_column(String(255), nullable=True)
    stripe_customer_id: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True, index=True)
    plan: Mapped[str] = mapped_column(String(50), default="free", server_default="free")
    videos_used_this_month: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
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
    videos = relationship("Video", back_populates="user", cascade="all, delete-orphan", lazy="selectin")

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email!r}>"
