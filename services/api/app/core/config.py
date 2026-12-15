
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    APP_NAME: str = "IndicVoice API"

    FRONTEND_ORIGIN: str = "http://localhost:3000"

    RECORDINGS_DIR: Path = BASE_DIR / "recordings"

    MAX_AUDIO_SIZE_MB: int = 25

    model_config = SettingsConfigDict(
        env_file=BASE_DIR / ".env",
        extra="ignore",
    )


settings = Settings()
