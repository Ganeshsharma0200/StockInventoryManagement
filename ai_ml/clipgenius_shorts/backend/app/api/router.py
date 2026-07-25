"""Aggregated API router that mounts all v1 sub-routers."""

from fastapi import APIRouter

from .v1.auth import router as auth_router
from .v1.shorts import router as shorts_router
from .v1.tasks import router as tasks_router
from .v1.users import router as users_router
from .v1.videos import router as videos_router
from .v1.payments import router as payments_router

api_router = APIRouter(prefix="/api/v1")

api_router.include_router(auth_router)
api_router.include_router(videos_router)
api_router.include_router(shorts_router)
api_router.include_router(tasks_router)
api_router.include_router(users_router)
api_router.include_router(payments_router)
