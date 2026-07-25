"""Pydantic schemas for request/response validation."""

from .auth import GoogleLoginResponse, RefreshTokenRequest, TokenResponse
from .user import UserCreate, UserRead, UserUpdate
from .video import (
    MultipartCompleteRequest,
    MultipartInitiateRequest,
    MultipartInitiateResponse,
    PresignPartRequest,
    PresignPartResponse,
    VideoRead,
    VideoWithShorts,
)
from .short import ShortRead, ShortDownloadResponse

__all__ = [
    "GoogleLoginResponse",
    "RefreshTokenRequest",
    "TokenResponse",
    "UserCreate",
    "UserRead",
    "UserUpdate",
    "MultipartCompleteRequest",
    "MultipartInitiateRequest",
    "MultipartInitiateResponse",
    "PresignPartRequest",
    "PresignPartResponse",
    "VideoRead",
    "VideoWithShorts",
    "ShortRead",
    "ShortDownloadResponse",
]
