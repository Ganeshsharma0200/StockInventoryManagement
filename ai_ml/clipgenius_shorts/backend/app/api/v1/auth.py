"""Google OAuth and JWT authentication routes.

Endpoints:
- GET  /auth/google/login    → Redirect to Google OAuth consent screen.
- GET  /auth/google/callback → Exchange auth code for tokens; issue JWTs.
- POST /auth/refresh         → Refresh an expired access token.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import RedirectResponse
from sqlalchemy.ext.asyncio import AsyncSession

from ...schemas.auth import (
    GoogleLoginResponse,
    RefreshTokenRequest,
    TokenResponse,
)
from ...services.auth_service import AuthService
from ..deps import get_db

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.get(
    "/google/login",
    response_model=GoogleLoginResponse,
    summary="Get Google OAuth login URL",
)
async def google_login() -> GoogleLoginResponse:
    """Return the Google OAuth authorization URL.

    The frontend should redirect the user to this URL to begin the
    OAuth consent flow.
    """
    url = AuthService.build_google_authorization_url()
    return GoogleLoginResponse(authorization_url=url)


@router.get(
    "/google/callback",
    response_model=TokenResponse,
    summary="Google OAuth callback",
)
async def google_callback(
    code: str,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Handle the Google OAuth callback.

    Exchanges the authorization code for Google tokens, fetches the
    user's profile, creates or updates the user record, and returns
    a JWT token pair.

    Args:
        code: Authorization code from Google.
        db: Database session.

    Returns:
        JWT access and refresh tokens.
    """
    try:
        google_tokens = await AuthService.exchange_code_for_tokens(code)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to exchange authorization code with Google.",
        )

    google_access_token = google_tokens.get("access_token")
    if not google_access_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No access token received from Google.",
        )

    try:
        userinfo = await AuthService.fetch_google_userinfo(google_access_token)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to fetch user info from Google.",
        )

    user = await AuthService.get_or_create_user(
        db=db,
        google_id=userinfo["id"],
        email=userinfo["email"],
        name=userinfo.get("name"),
        avatar_url=userinfo.get("picture"),
    )

    return AuthService.issue_tokens(user)


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refresh access token",
)
async def refresh_token(
    body: RefreshTokenRequest,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Issue a new token pair using a valid refresh token.

    Args:
        body: Request containing the refresh token.
        db: Database session.

    Returns:
        New JWT access and refresh tokens.
    """
    tokens = await AuthService.refresh_access_token(db, body.refresh_token)
    if tokens is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token.",
        )
    return tokens


@router.post(
    "/google/token-exchange",
    response_model=TokenResponse,
    summary="Exchange Google access token for backend JWT",
)
async def google_token_exchange(
    body: dict,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    """Exchange a Google access token for a backend JWT token pair.

    This is used by the NextAuth frontend to get backend-compatible
    tokens after Google sign-in.

    Args:
        body: Dict with ``google_access_token`` key.
        db: Database session.

    Returns:
        JWT access and refresh tokens.
    """
    google_access_token = body.get("google_access_token")
    if not google_access_token:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="google_access_token is required.",
        )

    try:
        userinfo = await AuthService.fetch_google_userinfo(google_access_token)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid Google access token.",
        )

    user = await AuthService.get_or_create_user(
        db=db,
        google_id=userinfo["id"],
        email=userinfo["email"],
        name=userinfo.get("name"),
        avatar_url=userinfo.get("picture"),
    )

    return AuthService.issue_tokens(user)
