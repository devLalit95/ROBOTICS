from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    ai_service_token: str = "local-dev-ai-token"
    qdrant_url: str = "http://localhost:6333"
    qdrant_collection: str = "guideline_chunks"
    embedding_model: str = "sentence-transformers/all-MiniLM-L6-v2"
    chunk_tokens: int = 450
    chunk_overlap_tokens: int = 60
    max_file_bytes: int = 10 * 1024 * 1024
    max_pdf_pages: int = 100
    max_extracted_chars: int = 250_000
    retrieval_top_k: int = 5
    retrieval_min_score: float = 0.25
    llm_api_url: str | None = None
    llm_api_key: str | None = None
    llm_model: str = "gpt-4o-mini"
    llm_timeout_seconds: float = 20.0


@lru_cache
def get_settings() -> Settings:
    return Settings()
