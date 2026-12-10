from pydantic_settings import BaseSettings
from pydantic import Field

from app.core.config.database import DatabaseSettings


class Settings(BaseSettings):
    db: DatabaseSettings = Field(default_factory=DatabaseSettings)

settings = Settings()