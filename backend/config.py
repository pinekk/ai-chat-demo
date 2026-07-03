from functools import lru_cache
from pathlib import Path
import os

from dotenv import load_dotenv
from openai import OpenAI


# Hardcode these three values here for quick local testing.
# Values in .env override these defaults.
HARDCODED_BASE_URL = "https://api.deep-think.top"
HARDCODED_MODEL_NAME = "gpt-5.5"
HARDCODED_API_KEY = "sk-d2927f0c894cd1166503bb1729944a367447a4eb8db74f003bc208d0858dc3a7"

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

load_dotenv(PROJECT_DIR / ".env")
load_dotenv(BACKEND_DIR / ".env", override=True)


class Settings:
    def __init__(self) -> None:
        self.base_url = os.getenv("OPENAI_BASE_URL", HARDCODED_BASE_URL).strip().rstrip("/")
        self.model_name = os.getenv("OPENAI_MODEL_NAME", HARDCODED_MODEL_NAME).strip()
        self.api_key = os.getenv("OPENAI_API_KEY", HARDCODED_API_KEY).strip()

    @property
    def is_ready(self) -> bool:
        return bool(self.base_url and self.model_name and self.api_key)

    @property
    def client_base_url(self) -> str:
        if self.base_url.endswith("/v1"):
            return self.base_url
        return f"{self.base_url}/v1"


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()


@lru_cache(maxsize=1)
def get_openai_client() -> OpenAI:
    settings = get_settings()
    return OpenAI(
        api_key=settings.api_key,
        base_url=settings.client_base_url,
        default_headers={"User-Agent": "curl/8.7.1"},
    )
