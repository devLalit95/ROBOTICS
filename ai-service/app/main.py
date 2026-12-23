from functools import lru_cache
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status

from app.config import Settings, get_settings
from app.embeddings import Embedder, QdrantVectorStore, SentenceTransformerEmbedder, VectorStore
from app.ingestion import IngestionValidationError, ingest_document
from app.retrieval import retrieve_guideline_evidence
from app.schemas import DeleteDocumentResponse, HealthResponse, IngestResponse, RetrieveRequest, RetrieveResponse
from app.security import verify_service_token


@lru_cache
def get_embedder() -> Embedder:
    settings = get_settings()
    return SentenceTransformerEmbedder(settings.embedding_model)


@lru_cache
def get_vector_store() -> VectorStore:
    settings = get_settings()
    return QdrantVectorStore(settings.qdrant_url, settings.qdrant_collection)


def create_app() -> FastAPI:
    app = FastAPI(title="Scholarship AI Ingestion Service", version="0.1.0")

    @app.get("/health", response_model=HealthResponse)
    def health() -> HealthResponse:
        return HealthResponse(status="ok")

    @app.post(
        "/internal/ingest",
        response_model=IngestResponse,
        dependencies=[Depends(verify_service_token)],
    )
    async def ingest(
        scholarshipId: str = Form(...),
        versionId: str = Form(...),
        documentId: str = Form(...),
        sha256: str = Form(...),
        mimeType: str = Form(...),
        file: UploadFile = File(...),
        settings: Settings = Depends(get_settings),
        embedder: Embedder = Depends(get_embedder),
        store: VectorStore = Depends(get_vector_store),
    ) -> IngestResponse:
        file_bytes = await file.read()
        try:
            chunk_count = ingest_document(
                scholarship_id=scholarshipId,
                version_id=versionId,
                document_id=documentId,
                expected_sha256=sha256,
                mime_type=mimeType,
                file_bytes=file_bytes,
                settings=settings,
                embedder=embedder,
                store=store,
            )
        except IngestionValidationError as exc:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc

        return IngestResponse(
            scholarshipId=scholarshipId,
            versionId=versionId,
            documentId=documentId,
            sha256=sha256.lower(),
            chunkCount=chunk_count,
            embeddingModel=embedder.model_name,
            vectorDimension=embedder.dimension,
            collectionName=store.collection_name,
        )

    @app.delete(
        "/internal/documents/{document_id}",
        response_model=DeleteDocumentResponse,
        dependencies=[Depends(verify_service_token)],
    )
    def delete_document(
        document_id: str,
        store: VectorStore = Depends(get_vector_store),
    ) -> DeleteDocumentResponse:
        store.delete_document(document_id)
        return DeleteDocumentResponse(documentId=document_id, deleted=True)

    @app.post(
        "/internal/retrieve",
        response_model=RetrieveResponse,
        dependencies=[Depends(verify_service_token)],
    )
    def retrieve(
        request: RetrieveRequest,
        settings: Settings = Depends(get_settings),
        embedder: Embedder = Depends(get_embedder),
        store: VectorStore = Depends(get_vector_store),
    ) -> RetrieveResponse:
        return retrieve_guideline_evidence(
            question=request.question,
            version_id=request.versionId,
            document_ids=request.documentIds,
            top_k=request.topK,
            settings=settings,
            embedder=embedder,
            store=store,
        )

    return app


app = create_app()
