"""Generated shorts routes.

Endpoints:
- GET /shorts              → List all user's shorts (paginated).
- GET /shorts/{id}         → Get short details.
- GET /shorts/{id}/download → Get presigned download URL.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...models.user import User
from ...schemas.short import ShortDownloadResponse, ShortRead
from ...services.shorts_service import ShortsService
from ..deps import get_current_user, get_db

router = APIRouter(prefix="/shorts", tags=["Shorts"])


@router.get(
    "",
    response_model=list[ShortRead],
    summary="List user's shorts",
)
async def list_shorts(
    skip: int = Query(0, ge=0, description="Records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[ShortRead]:
    """Return a paginated list of all shorts belonging to the user."""
    shorts, _ = await ShortsService.list_shorts(
        db=db,
        user_id=current_user.id,
        skip=skip,
        limit=limit,
    )
    return [ShortRead.model_validate(s) for s in shorts]


@router.get(
    "/{short_id}",
    response_model=ShortRead,
    summary="Get short details",
)
async def get_short(
    short_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ShortRead:
    """Return details for a single generated short."""
    short = await ShortsService.get_short(db, short_id, current_user.id)
    if short is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short not found.",
        )
    return ShortRead.model_validate(short)


@router.get(
    "/{short_id}/download",
    response_model=ShortDownloadResponse,
    summary="Download short",
)
async def download_short(
    short_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ShortDownloadResponse:
    """Generate a presigned S3 download URL for a short.

    The returned URL is valid for 1 hour.
    """
    short = await ShortsService.get_short(db, short_id, current_user.id)
    if short is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Short not found.",
        )
    # Sanitize filename to ASCII for S3 Content-Disposition header
    import re
    raw_name = short.title or f"short_{short.id}"
    safe_name = raw_name.encode("ascii", "ignore").decode("ascii")
    safe_name = re.sub(r"[^a-zA-Z0-9_\- ]", "", safe_name).strip() or f"short_{short.id}"
    url = ShortsService.generate_download_url(
        s3_key=short.s3_key,
        filename=f"{safe_name}.mp4",
    )
    return ShortDownloadResponse(download_url=url)
