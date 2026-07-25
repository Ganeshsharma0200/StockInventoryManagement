"""Import all models so Alembic can detect them via ``Base.metadata``.

Every new model module must be imported here.
"""

from .database import Base  # noqa: F401
from ...models.user import User  # noqa: F401
from ...models.video import Video  # noqa: F401
from ...models.short import Short  # noqa: F401

__all__ = ["Base", "User", "Video", "Short"]
