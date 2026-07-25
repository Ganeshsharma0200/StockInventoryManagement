"""Payment API routes — Stripe checkout, webhooks, and billing portal."""

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.ext.asyncio import AsyncSession

from ..deps import get_db, get_current_user
from ...models.user import User
from ...services.payment_service import (
    create_checkout_session,
    create_billing_portal_session,
    handle_webhook_event,
    check_usage_limit,
    get_plans,
)
from ...core.config import settings

router = APIRouter(prefix="/payments", tags=["payments"])


@router.get("/plans")
async def list_plans():
    """List all available subscription plans."""
    all_plans = get_plans()
    plans = []
    for key, plan in all_plans.items():
        plans.append({
            "id": key,
            "name": plan["name"],
            "price_monthly": plan["price_monthly"],
            "videos_per_month": plan["videos_per_month"],
            "features": _get_plan_features(key),
        })
    return {"plans": plans}


@router.get("/usage")
async def get_usage(
    current_user: User = Depends(get_current_user),
):
    """Get current user's plan usage."""
    return check_usage_limit(
        plan=current_user.plan,
        videos_used=current_user.videos_used_this_month,
    )


@router.post("/checkout")
async def create_checkout(
    plan: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a Stripe checkout session for plan upgrade."""
    if plan not in ("pro", "business"):
        raise HTTPException(status_code=400, detail="Invalid plan. Choose 'pro' or 'business'.")

    if current_user.plan == plan:
        raise HTTPException(status_code=400, detail=f"You are already on the {plan} plan.")

    frontend_url = settings.FRONTEND_URL

    try:
        result = await create_checkout_session(
            user_id=current_user.id,
            user_email=current_user.email,
            plan=plan,
            success_url=f"{frontend_url}/settings?payment=success",
            cancel_url=f"{frontend_url}/settings?payment=cancelled",
            db=db,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Payment error: {str(e)}")


@router.post("/billing-portal")
async def billing_portal(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a Stripe Billing Portal session for subscription management."""
    frontend_url = settings.FRONTEND_URL

    try:
        result = await create_billing_portal_session(
            user_id=current_user.id,
            return_url=f"{frontend_url}/settings",
            db=db,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/webhook")
async def stripe_webhook(
    request: Request,
    db: AsyncSession = Depends(get_db),
):
    """
    Stripe webhook endpoint — receives subscription events.
    
    Configure this URL in Stripe Dashboard:
    https://your-domain.com/api/v1/payments/webhook
    """
    payload = await request.body()
    signature = request.headers.get("stripe-signature", "")

    try:
        result = await handle_webhook_event(payload, signature, db)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


def _get_plan_features(plan: str) -> list[str]:
    """Get feature list for a plan."""
    features = {
        "free": [
            "5 videos per month",
            "Basic AI detection",
            "Standard captions",
            "720p export",
        ],
        "pro": [
            "100 videos per month",
            "Advanced viral detection",
            "All caption styles",
            "1080p export",
            "Priority processing",
            "Face tracking",
        ],
        "business": [
            "Unlimited videos",
            "Premium viral detection",
            "Custom caption styles",
            "4K export",
            "Priority processing",
            "Face tracking",
            "API access",
            "Team collaboration",
            "Dedicated support",
        ],
    }
    return features.get(plan, [])
