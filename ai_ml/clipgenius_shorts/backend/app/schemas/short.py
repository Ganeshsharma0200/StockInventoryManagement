"""Short (generated clip) schemas."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class ShortRead(BaseModel):
    """Short detail returned by the API."""

    id: int
    video_id: int
    s3_key: str
    title: Optional[str] = None
    start_time: float
    end_time: float
    duration_seconds: int
    viral_score: Optional[float] = None
    caption_style: Optional[str] = None
    status: str
    thumbnail_url: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ShortDownloadResponse(BaseModel):
    """Response containing a presigned download URL for a short."""

    download_url: str = Field(..., description="Presigned S3 download URL.")
