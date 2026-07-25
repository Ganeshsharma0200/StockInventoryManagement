"""Celery application instance.

Configured with Redis as broker and result backend.
``task_acks_late`` ensures messages are acknowledged only after the task
completes, and ``worker_prefetch_multiplier=1`` avoids greedy prefetching
so long-running tasks don't starve other workers.
"""

from celery import Celery

from ...core.config import settings

celery_app = Celery(
    "ai_shorts_worker",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

celery_app.conf.update(
    task_acks_late=True,
    worker_prefetch_multiplier=1,
    task_serializer="json",
    result_serializer="json",
    accept_content=["json"],
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    result_expires=86400,  # 24 hours
    broker_connection_retry_on_startup=True,
)

# Auto-discover tasks in the worker package
celery_app.autodiscover_tasks(
    ["app.infrastructure.worker"],
    force=True,
)
