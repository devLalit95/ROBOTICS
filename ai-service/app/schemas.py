from typing import Literal
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str


class IngestResponse(BaseModel):
    scholarshipId: str
    versionId: str
    documentId: str
    sha256: str
    chunkCount: int
    embeddingModel: str
    vectorDimension: int
    collectionName: str


class DeleteDocumentResponse(BaseModel):
    documentId: str
    deleted: bool


class RetrieveRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    versionId: str = Field(min_length=1)
    documentIds: list[str] = Field(min_length=1)
    topK: int = Field(default=5, ge=1, le=5)


class RetrievedChunk(BaseModel):
    chunkId: str
    documentId: str
    page: int | None = None
    lineStart: int | None = None
    lineEnd: int | None = None
    text: str
    score: float


class RetrieveResponse(BaseModel):
    mode: Literal["GROUNDED_ANSWER", "EXCERPTS_ONLY", "INSUFFICIENT_EVIDENCE"]
    answer: str | None = None
    chunks: list[RetrievedChunk] = []
    citedChunkIds: list[str] = []
    warning: str | None = None
