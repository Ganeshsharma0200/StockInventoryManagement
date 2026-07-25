"""Shorts management service."""

from typing import Optional, Sequence

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..infrastructure.storage.s3 import get_s3_client
from ..models.short import Short
from ..models.video import Video


class ShortsService:
    """Business logic for listing and downloading generated shorts."""

    @staticmethod
    async def list_shorts(
        db: AsyncSession,
        user_id: int,
        skip: int = 0,
        limit: int = 20,
    ) -> tuple[Sequence[Short], int]:
        """Return a paginated list of all shorts for a user.

        Shorts are resolved through the ``Video.user_id`` relationship.

        Args:
            db: Active async database session.
            user_id: ID of the authenticated user.
            skip: Number of records to skip.
            limit: Maximum records to return.

        Returns:
            Tuple of (shorts list, total count).
        """
        count_stmt = (
            select(func.count())
            .select_from(Short)
            .join(Video, Short.video_id == Video.id)
            .where(Video.user_id == user_id)
        )
        count_result = await db.execute(count_stmt)
        total = count_result.scalar() or 0

        stmt = (
            select(Short)
            .join(Video, Short.video_id == Video.id)
            .where(Video.user_id == user_id)
            .order_by(Short.created_at.desc())
            .offset(skip)
            .limit(limit)
        )
        result = await db.execute(stmt)
        shorts = result.scalars().all()

        return shorts, total

    @staticmethod
    async def get_short(
        db: AsyncSession,
        short_id: int,
        user_id: int,
    ) -> Optional[Short]:
        """Fetch a single short, ensuring the parent video belongs to the user.

        Args:
            db: Active async database session.
            short_id: Short primary key.
            user_id: Authenticated user's ID.

        Returns:
            The ``Short`` instance or ``None``.
        """
        stmt = (
            select(Short)
            .join(Video, Short.video_id == Video.id)
            .where(Short.id == short_id, Video.user_id == user_id)
        )
        result = await db.execute(stmt)
        return result.scalar_one_or_none()

    @staticmethod
    def generate_download_url(s3_key: str, filename: Optional[str] = None) -> str:
        """Generate a presigned S3 download URL for a short.

        Args:
            s3_key: The S3 object key for the short.
            filename: Optional filename for the Content-Disposition header.

        Returns:
            Presigned download URL.
        """
        s3 = get_s3_client()
        return s3.generate_download_url(s3_key, filename=filename)
