import os
from typing import List
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """
    Central Configuration Settings using Pydantic.
    Reads environment variables from .env file automatically.
    Supports seamless switching between Gemini (Primary) and Groq (Fallback) LLM providers.
    """
    APP_NAME: str = "SentinelServicing"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # Database
    DATABASE_URL: str = "sqlite:///./sentinel.db"

    # LLM Provider Configuration
    LLM_PROVIDER: str = os.getenv("LLM_PROVIDER", "gemini")  # "gemini" or "groq"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")

    # Security & CORS
    SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", os.getenv("SECRET_KEY", "sentinel-servicing-amex-hackathon-2026-secret-key-prod"))
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "sentinel-servicing-amex-hackathon-2026-secret-key-prod")
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_HOURS: int = 24
    CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


# Global Singleton Settings Instance
settings = Settings()
