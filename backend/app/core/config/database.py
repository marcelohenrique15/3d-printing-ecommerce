from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL
from pathlib import Path


path_env: Path = Path(__file__).parents[3] / ".env"


class DatabaseSettings(BaseSettings):
    model_config = SettingsConfigDict(env_prefix="DB_", env_file_encoding='utf-8', env_file=path_env, extra="ignore")

    host: str
    port: int
    user: str
    password: str
    name: str

    @property
    def url(self) -> URL:
        url = URL.create(
            drivername="postgresql+psycopg",
            username=self.user,
            password=self.password,
            host=self.host,
            port=self.port,
            database=self.name
        )

        return url