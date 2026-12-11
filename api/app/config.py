from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Local runs read the .env at the repo root. Deploys set real environment variables.
    model_config = SettingsConfigDict(env_file=Path(__file__).parents[2] / ".env", extra="ignore")

    environment: str = "local"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5433/tasks"
    # The Groq client refuses to start without it.
    groq_api_key: str = ""
    groq_model: str = "openai/gpt-oss-120b"
    sentry_dsn: str = ""
    # Render sets it to the deployed commit.
    render_git_commit: str = ""

    @field_validator("database_url")
    @classmethod
    def use_psycopg(cls, url: str) -> str:
        """Open Postgres URLs with psycopg 3."""
        # Render gives postgresql:// URLs, which SQLAlchemy would open with psycopg2.
        return url.replace("postgresql://", "postgresql+psycopg://", 1)


settings = Settings()
