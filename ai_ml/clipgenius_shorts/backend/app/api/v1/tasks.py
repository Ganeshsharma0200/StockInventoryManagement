"""Celery task status polling routes.

Endpoints:
- GET /tasks/{task_id} → Check the status of a Celery background task.
"""

from typing import Any

from fastapi import APIRouter, Depends

from ...infrastructure.worker.celery_app import celery_app
from ...models.user import User
from ..deps import get_current_user

router = APIRouter(prefix="/tasks", tags=["Tasks"])


@router.get(
    "/{task_id}",
    summary="Get task status",
)
async def get_task_status(
    task_id: str,
    current_user: User = Depends(get_current_user),
) -> dict[str, Any]:
    """Check the current status of a Celery task.

    Returns the task state, result (if completed), and any error info.

    Args:
        task_id: The Celery task ID to query.
        current_user: Authenticated user (ensures auth gate).

    Returns:
        Dict with ``task_id``, ``status``, and optional ``result``/``error``.
    """
    result = celery_app.AsyncResult(task_id)
    response: dict[str, Any] = {
        "task_id": task_id,
        "status": result.status,
    }

    if result.ready():
        if result.successful():
            response["result"] = result.result
        else:
            response["error"] = str(result.result)
    elif result.status == "STARTED":
        response["info"] = result.info

    return response
