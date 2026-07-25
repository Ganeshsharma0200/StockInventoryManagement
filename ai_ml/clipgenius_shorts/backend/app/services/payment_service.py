"""
Payment Service — Stripe integration for subscription management.

Handles:
- Creating Stripe checkout sessions
- Webhook processing (subscription created, updated, cancelled)
- Plan management (free → pro → business)
- Usage tracking and limits
"""

import logging
from datetime import datetime
from typing import Optional, Any

from sqlalchemy import update, select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.config import settings

logger = logging.getLogger(__name__)


def get_plans() -> dict:
    """Return plan definitions with Stripe price IDs loaded from settings."""
    return {
        "free": {
            "name": "Free",
            "price_monthly": 0,
            "videos_per_month": 5,
            "stripe_price_id": None,
        },
        "pro": {
            "name": "Pro",
            "price_monthly": 29,
            "videos_per_month": 100,
            "stripe_price_id": settings.STRIPE_PRO_PRICE_ID or None,
        },
        "business": {
            "name": "Business",
            "price_monthly": 99,
            "videos_per_month": 999999,
            "stripe_price_id": settings.STRIPE_BUSINESS_PRICE_ID or None,
        },
    }


def get_stripe_client():
    """Get configured Stripe client."""
    try:
        import stripe
    except ImportError:
        raise RuntimeError("stripe not installed. Run: pip install stripe")

    stripe.api_key = settings.STRIPE_SECRET_KEY
    return stripe


async def create_checkout_session(
    user_id: int,
    user_email: str,
    plan: str,
    success_url: str,
    cancel_url: str,
    db: AsyncSession,
) -> dict:
    """
    Create a Stripe Checkout session for plan upgrade.
    
    Args:
        user_id: User's database ID
        user_email: User's email for Stripe
        plan: Target plan ('pro' or 'business')
        success_url: URL to redirect after successful payment
        cancel_url: URL to redirect if user cancels
        db: Database session
    
    Returns:
        Dict with checkout session URL and ID.
    """
    stripe = get_stripe_client()
    plans = get_plans()
    plan_config = plans.get(plan)

    if not plan_config or not plan_config["stripe_price_id"]:
        raise ValueError(f"Invalid plan: {plan}. Stripe price ID not configured.")

    # Get or create Stripe customer
    from ..models.user import User
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise ValueError(f"User {user_id} not found")

    # Check if user already has a Stripe customer ID
    stripe_customer_id = getattr(user, "stripe_customer_id", None)

    if not stripe_customer_id:
        # Create Stripe customer
        customer = stripe.Customer.create(
            email=user_email,
            metadata={"user_id": str(user_id)},
        )
        stripe_customer_id = customer.id
        # Save to DB so we don't create duplicate customers
        user.stripe_customer_id = stripe_customer_id
        await db.flush()

    # Create checkout session
    session = stripe.checkout.Session.create(
        customer=stripe_customer_id,
        mode="subscription",
        line_items=[{
            "price": plan_config["stripe_price_id"],
            "quantity": 1,
        }],
        success_url=success_url + "?session_id={CHECKOUT_SESSION_ID}",
        cancel_url=cancel_url,
        metadata={
            "user_id": str(user_id),
            "plan": plan,
        },
        subscription_data={
            "metadata": {
                "user_id": str(user_id),
                "plan": plan,
            },
        },
    )

    logger.info(f"Checkout session created for user {user_id}: {session.id} (plan: {plan})")

    return {
        "checkout_url": session.url,
        "session_id": session.id,
    }


async def create_billing_portal_session(
    user_id: int,
    return_url: str,
    db: AsyncSession,
) -> dict:
    """
    Create a Stripe Billing Portal session for managing subscription.
    Users can update payment method, change plan, or cancel.
    """
    stripe = get_stripe_client()

    from ..models.user import User
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if not user:
        raise ValueError(f"User {user_id} not found")

    stripe_customer_id = getattr(user, "stripe_customer_id", None)
    if not stripe_customer_id:
        raise ValueError("User has no Stripe subscription")

    session = stripe.billing_portal.Session.create(
        customer=stripe_customer_id,
        return_url=return_url,
    )

    return {"portal_url": session.url}


async def handle_webhook_event(
    payload: bytes,
    signature: str,
    db: AsyncSession,
) -> dict:
    """
    Process Stripe webhook events.
    
    Key events handled:
    - checkout.session.completed → Activate subscription
    - customer.subscription.updated → Plan change
    - customer.subscription.deleted → Downgrade to free
    - invoice.payment_failed → Notify user
    """
    stripe = get_stripe_client()
    from ..core.config import settings

    try:
        event = stripe.Webhook.construct_event(
            payload, signature, settings.STRIPE_WEBHOOK_SECRET
        )
    except (ValueError, stripe.error.SignatureVerificationError) as e:
        logger.error(f"Webhook signature verification failed: {e}")
        raise ValueError("Invalid webhook signature")

    event_type = event["type"]
    data = event["data"]["object"]
    logger.info(f"Processing webhook: {event_type}")

    from ..models.user import User

    if event_type == "checkout.session.completed":
        # Subscription created via checkout
        user_id = int(data["metadata"]["user_id"])
        plan = data["metadata"]["plan"]

        await db.execute(
            update(User).where(User.id == user_id).values(
                plan=plan,
                videos_used_this_month=0,  # Reset on plan change
            )
        )
        await db.commit()
        logger.info(f"User {user_id} upgraded to {plan}")

    elif event_type == "customer.subscription.updated":
        user_id_str = data.get("metadata", {}).get("user_id")
        if user_id_str:
            plan = data["metadata"].get("plan", "pro")
            await db.execute(
                update(User).where(User.id == int(user_id_str)).values(plan=plan)
            )
            await db.commit()
            logger.info(f"User {user_id_str} subscription updated to {plan}")

    elif event_type == "customer.subscription.deleted":
        user_id_str = data.get("metadata", {}).get("user_id")
        if user_id_str:
            await db.execute(
                update(User).where(User.id == int(user_id_str)).values(plan="free")
            )
            await db.commit()
            logger.info(f"User {user_id_str} subscription cancelled → free")

    elif event_type == "invoice.payment_failed":
        customer_id = data.get("customer")
        logger.warning(f"Payment failed for customer {customer_id}")
        # In production: send email notification

    return {"event_type": event_type, "status": "processed"}


def check_usage_limit(plan: str, videos_used: int) -> dict:
    """
    Check if user has reached their plan's video limit.
    
    Returns:
        Dict with can_upload, videos_remaining, limit info.
    """
    plans = get_plans()
    plan_config = plans.get(plan, plans["free"])
    limit = plan_config["videos_per_month"]
    remaining = max(0, limit - videos_used)

    return {
        "can_upload": videos_used < limit,
        "videos_used": videos_used,
        "videos_limit": limit,
        "videos_remaining": remaining,
        "plan": plan,
        "plan_name": plan_config["name"],
    }
