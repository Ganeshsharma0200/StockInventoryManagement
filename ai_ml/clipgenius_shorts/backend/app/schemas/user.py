"""User schemas."""

from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserCreate(BaseModel):
    """Schema for creating a new user (used internally)."""

    email: EmailStr
    name: Optional[str] = None
    avatar_url: Optional[str] = None
    google_id: Optional[str] = None


class UserRead(BaseModel):
    """Public user profile returned by the API."""

    id: int
    name: Optional[str] = None
    email: str
    avatar_url: Optional[str] = None
    plan: str = "free"
    videos_used_this_month: int = 0
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Fields the user may update on their own profile."""

    name: Optional[str] = Field(None, max_length=255)
    avatar_url: Optional[str] = Field(None, max_length=512)
