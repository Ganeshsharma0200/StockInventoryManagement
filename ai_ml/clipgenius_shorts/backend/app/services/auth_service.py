"""Authentication service for Google OAuth and JWT management."""

from typing import Any, Optional
from urllib.parse import urlencode

import httpx
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.config import settings
from ..core.security import create_access_token, create_refresh_token, decode_token
from ..models.user import User
from ..schemas.auth import TokenResponse

# Google OAuth endpoints
GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo"


class AuthService:
    """Handles Google OAuth flow and JWT token lifecycle."""

    @staticmethod
    def build_google_authorization_url() -> str:
        """Build the Google OAuth authorization URL.

        Returns:
            Full authorization URL the frontend should redirect the user to.
        """
        params = {
            "client_id": settings.GOOGLE_CLIENT_ID,
            "redirect_uri": settings.GOOGLE_REDIRECT_URI,
            "response_type": "code",
            "scope": "openid email profile",
            "access_type": "offline",
            "prompt": "consent",
        }
        return f"{GOOGLE_AUTH_URL}?{urlencode(params)}"

    @staticmethod
    async def exchange_code_for_tokens(code: str) -> dict[str, Any]:
        """Exchange an authorization code for Google tokens.

        Args:
            code: The authorization code received from Google.

        Returns:
            Dict containing ``access_token``, ``id_token``, etc.

        Raises:
            httpx.HTTPStatusError: If the token exchange fails.
        """
        async with httpx.AsyncClient() as client:
            response = await client.post(
                GOOGLE_TOKEN_URL,
                data={
                    "code": code,
                    "client_id": settings.GOOGLE_CLIENT_ID,
                    "client_secret": settings.GOOGLE_CLIENT_SECRET,
                    "redirect_uri": settings.GOOGLE_REDIRECT_URI,
                    "grant_type": "authorization_code",
                },
            )
            response.raise_for_status()
            return response.json()

    @staticmethod
    async def fetch_google_userinfo(access_token: str) -> dict[str, Any]:
        """Fetch the authenticated user's profile from Google.

        Args:
            access_token: The Google access token.

        Returns:
            Dict with ``id``, ``email``, ``name``, ``picture``, etc.

        Raises:
            httpx.HTTPStatusError: If the userinfo request fails.
        """
        async with httpx.AsyncClient() as client:
            response = await client.get(
                GOOGLE_USERINFO_URL,
                headers={"Authorization": f"Bearer {access_token}"},
            )
            response.raise_for_status()
            return response.json()

    @staticmethod
    async def get_or_create_user(
        db: AsyncSession,
        google_id: str,
        email: str,
        name: Optional[str] = None,
        avatar_url: Optional[str] = None,
    ) -> User:
        """Find an existing user by Google ID / email, or create a new one.

        Args:
            db: Active async database session.
            google_id: Google's unique subject identifier.
            email: User's email address.
            name: Display name from Google profile.
            avatar_url: Profile picture URL.

        Returns:
            The existing or newly created ``User`` instance.
        """
        # Try to find by google_id first
        stmt = select(User).where(User.google_id == google_id)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()

        if user is not None:
            # Update profile fields on each login
            if name:
                user.name = name
            if avatar_url:
                user.avatar_url = avatar_url
            return user

        # Try by email (user may have been pre-created)
        stmt = select(User).where(User.email == email)
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()

        if user is not None:
            user.google_id = google_id
            if name:
                user.name = name
            if avatar_url:
                user.avatar_url = avatar_url
            return user

        # Create new user
        user = User(
            google_id=google_id,
            email=email,
            name=name,
            avatar_url=avatar_url,
        )
        db.add(user)
        try:
            await db.flush()
        except Exception:
            # Race condition: another request created the user
            await db.rollback()
            stmt = select(User).where(User.google_id == google_id)
            result = await db.execute(stmt)
            user = result.scalar_one_or_none()
            if user is not None:
                return user
            # Fallback: try by email
            stmt = select(User).where(User.email == email)
            result = await db.execute(stmt)
            user = result.scalar_one_or_none()
            if user is not None:
                return user
            raise
        return user

    @staticmethod
    def issue_tokens(user: User) -> TokenResponse:
        """Issue JWT access and refresh tokens for a user.

        Args:
            user: The authenticated ``User`` instance.

        Returns:
            ``TokenResponse`` containing both tokens.
        """
        payload = {"sub": str(user.id), "email": user.email}
        return TokenResponse(
            access_token=create_access_token(payload),
            refresh_token=create_refresh_token(payload),
        )

    @staticmethod
    async def refresh_access_token(
        db: AsyncSession,
        refresh_token: str,
    ) -> Optional[TokenResponse]:
        """Validate a refresh token and issue a new token pair.

        Args:
            db: Active async database session.
            refresh_token: The refresh JWT to validate.

        Returns:
            A new ``TokenResponse`` or ``None`` if the token is invalid.
        """
        payload = decode_token(refresh_token)
        if payload is None or payload.get("type") != "refresh":
            return None

        user_id = payload.get("sub")
        if user_id is None:
            return None

        stmt = select(User).where(User.id == int(user_id))
        result = await db.execute(stmt)
        user = result.scalar_one_or_none()

        if user is None:
            return None

        token_payload = {"sub": str(user.id), "email": user.email}
        return TokenResponse(
            access_token=create_access_token(token_payload),
            refresh_token=create_refresh_token(token_payload),
        )
