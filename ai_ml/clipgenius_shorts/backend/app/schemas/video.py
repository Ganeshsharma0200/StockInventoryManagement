"""Video schemas."""

from datetime import datetime
from typing import Any, Optional

from pydantic import BaseModel, Field


# ── Multipart upload ─────────────────────────────────────────────

class MultipartInitiateRequest(BaseModel):
    """Request to start a multipart S3 upload."""

    title: str = Field(..., min_length=1, max_length=500, description="Video title.")
    content_type: str = Field(default="video/mp4", description="MIME type of the video.")


class MultipartInitiateResponse(BaseModel):
    """Response after initiating a multipart upload."""

    upload_id: str = Field(..., description="S3 multipart upload ID.")
    s3_key: str = Field(..., description="S3 object key for the upload.")
    video_id: int = Field(..., description="Database ID of the created video record.")


class PresignPartRequest(BaseModel):
    """Query parameters for requesting a presigned part URL."""

    upload_id: str = Field(..., description="S3 multipart upload ID.")
    s3_key: str = Field(..., description="S3 object key.")
    part_number: int = Field(..., ge=1, le=10000, description="Part number (1-based).")


class PresignPartResponse(BaseModel):
    """Response containing the presigned URL for a part upload."""

    presigned_url: str = Field(..., description="URL to PUT the part data to.")


class MultipartCompleteRequest(BaseModel):
    """Request to complete a multipart upload."""

    upload_id: str = Field(..., description="S3 multipart upload ID.")
    s3_key: str = Field(..., description="S3 object key.")
    video_id: int = Field(..., description="Database ID of the video.")
    parts: list[dict[str, Any]] = Field(
        ...,
        description='List of {"ETag": "...", "PartNumber": N} dicts.',
    )


# ── Video reads ──────────────────────────────────────────────────

class VideoRead(BaseModel):
    """Video summary returned in list views."""

    id: int
    user_id: int
    title: str
    s3_key: str
    status: str
    duration_seconds: Optional[int] = None
    error_message: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class ShortInVideo(BaseModel):
    """Minimal short representation embedded in a video detail response."""

    id: int
    s3_key: str
    title: Optional[str] = None
    start_time: float
    end_time: float
    duration_seconds: int
    viral_score: Optional[float] = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class VideoWithShorts(VideoRead):
    """Video detail response including associated shorts."""

    transcript: Optional[str] = None
    shorts: list[ShortInVideo] = []
