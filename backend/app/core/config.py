import json

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    APP_ENV: str = "development"
    GEMINI_API_KEY: str
    GEMINI_MODEL: str = "gemini-3.5-flash-lite"
    FIREBASE_PROJECT_ID: str
    FIREBASE_PRIVATE_KEY: str
    FIREBASE_CLIENT_EMAIL: str
    # Name used by the existing Render service
    allowed_origins: str = ""
    MAX_TOKENS: int = 700
    RATE_LIMIT_PER_MINUTE: int = 12
    RATE_LIMIT_PER_DAY: int = 200

    @property
    def ALLOWED_ORIGINS(self) -> list[str]:
        raw = self.allowed_origins.strip()
        if not raw:
            return ["http://localhost:3000", "https://chigui-app.web.app"]
        found = json.loads(raw) if raw.startswith("[") else raw.split(",")
        return [o.strip().rstrip("/") for o in found if o.strip()]


settings = Settings()
