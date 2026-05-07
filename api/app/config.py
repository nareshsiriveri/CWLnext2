from pathlib import Path

from pydantic_settings import BaseSettings

_DEFAULT_SQLITE = "sqlite+aiosqlite:///" + str(Path(__file__).resolve().parent.parent / "cwlnext.db")


class Settings(BaseSettings):
    database_url: str = _DEFAULT_SQLITE
    redis_url: str = "redis://localhost:6379/0"
    api_cors_origins: str = "http://localhost:3000"
    secret_key: str = "change-me-in-production"

    model_config = {"env_file": "../.env", "env_file_encoding": "utf-8", "extra": "ignore"}


settings = Settings()
