"""Authentication schemas."""

from pydantic import BaseModel, Field


class TokenResponse(BaseModel):
    """JWT token pair returned after successful authentication."""

    access_token: str = Field(..., description="Short-lived JWT access token.")
    refresh_token: str = Field(..., description="Long-lived JWT refresh token.")
    token_type: str = Field(default="bearer", description="Token type, always 'bearer'.")


class GoogleLoginResponse(BaseModel):
    """Response containing the Google OAuth authorization URL."""

    authorization_url: str = Field(..., description="URL to redirect the user to for Google login.")


class RefreshTokenRequest(BaseModel):
    """Request body for refreshing an access token."""

    refresh_token: str = Field(..., description="The refresh token previously issued.")
