from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    app_name: str = "AI Project Portal"
    database_url: str = "sqlite:///./ai_project_portal.db"
    debug: bool = False

    class Config:
        env_file = ".env"
        # Allow DATABASE_URL to map to database_url
        env_mapping = {"database_url": "DATABASE_URL"}


@lru_cache()
def get_settings() -> Settings:
    return Settings()
