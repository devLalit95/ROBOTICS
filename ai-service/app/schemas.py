from pydantic import BaseModel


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
