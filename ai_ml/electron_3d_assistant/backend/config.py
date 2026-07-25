"""
MadyAI Configuration — loads settings from environment / .env file.
"""

from pathlib import Path
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application-wide settings.  Values can be overridden via a `.env` file
    placed next to this module or via real environment variables."""

    APP_NAME: str = "MadyAI"
    VERSION: str = "1.0.0"
    HOST: str = "127.0.0.1"
    PORT: int = 8000

    # Ollama
    OLLAMA_HOST: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen:latest"

    # Database
    DATABASE_PATH: str = "data/memory.db"

    # Logging
    LOG_LEVEL: str = "info"

    # Conversation
    MAX_CONVERSATION_HISTORY: int = 50

    model_config = {
        "env_file": [".env", "../.env"],
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
