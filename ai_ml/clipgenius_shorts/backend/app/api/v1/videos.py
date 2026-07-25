"""Video management routes.

Endpoints:
- POST /videos/upload/initiate → Initiate multipart S3 upload.
- GET  /videos/upload/presign  → Get presigned URL for a part.
- POST /videos/upload/complete → Complete multipart upload.
- GET  /videos                 → List user's videos (paginated).
- GET  /videos/{id}            → Get video details + shorts.
- DELETE /videos/{id}          → Delete video and associated data.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...models.user import User
from ...schemas.video import (
    MultipartCompleteRequest,
    MultipartInitiateRequest,
    MultipartInitiateResponse,
    PresignPartResponse,
    VideoRead,
    VideoWithShorts,
)
from ...services.video_service import VideoService
from ..deps import get_current_user, get_db

router = APIRouter(prefix="/videos", tags=["Videos"])


@router.post(
    "/upload/initiate",
    response_model=MultipartInitiateResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Initiate multipart upload",
)
async def initiate_upload(
    body: MultipartInitiateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> MultipartInitiateResponse:
    """Start a multipart S3 upload.

    Creates a Video record in ``uploading`` status and returns the S3
    upload ID and object key so the frontend can upload parts directly.
    """
    try:
        result = await VideoService.initiate_upload(
            db=db,
            user_id=current_user.id,
            title=body.title,
            content_type=body.content_type,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(exc),
        )
    return MultipartInitiateResponse(**result)


@router.get(
    "/upload/presign",
    response_model=PresignPartResponse,
    summary="Get presigned URL for part upload",
)
async def presign_part(
    upload_id: str = Query(..., description="S3 multipart upload ID"),
    s3_key: str = Query(..., description="S3 object key"),
    part_number: int = Query(..., ge=1, le=10000, description="Part number"),
    current_user: User = Depends(get_current_user),
) -> PresignPartResponse:
    """Generate a presigned URL for uploading a single part.

    The frontend PUTs the file chunk directly to this URL.
    """
    url = VideoService.generate_part_url(s3_key, upload_id, part_number)
    return PresignPartResponse(presigned_url=url)


@router.post(
    "/upload/complete",
    response_model=VideoRead,
    summary="Complete multipart upload",
)
async def complete_upload(
    body: MultipartCompleteRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VideoRead:
    """Finalise the multipart upload and trigger background processing.

    Marks the video as ``processing`` and dispatches a Celery task.
    """
    try:
        video = await VideoService.complete_upload(
            db=db,
            video_id=body.video_id,
            s3_key=body.s3_key,
            upload_id=body.upload_id,
            parts=body.parts,
            user_id=current_user.id,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(exc),
        )
    return VideoRead.model_validate(video)


@router.get(
    "",
    response_model=list[VideoRead],
    summary="List user's videos",
)
async def list_videos(
    skip: int = Query(0, ge=0, description="Records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max records"),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> list[VideoRead]:
    """Return a paginated list of the authenticated user's videos."""
    videos, _ = await VideoService.list_videos(
        db=db,
        user_id=current_user.id,
        skip=skip,
        limit=limit,
    )
    return [VideoRead.model_validate(v) for v in videos]


@router.get(
    "/{video_id}",
    response_model=VideoWithShorts,
    summary="Get video details",
)
async def get_video(
    video_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> VideoWithShorts:
    """Return video details including associated shorts."""
    video = await VideoService.get_video(db, video_id, current_user.id)
    if video is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found.",
        )
    return VideoWithShorts.model_validate(video)


@router.delete(
    "/{video_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Delete a video",
)
async def delete_video(
    video_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete a video, its shorts, and all S3 objects."""
    deleted = await VideoService.delete_video(db, video_id, current_user.id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Video not found.",
        )
