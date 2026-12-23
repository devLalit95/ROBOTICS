from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol, Sequence

from qdrant_client import QdrantClient
from qdrant_client.http import models as qmodels


class Embedder(Protocol):
    model_name: str
    dimension: int

    def embed(self, texts: Sequence[str]) -> list[list[float]]: ...


class VectorStore(Protocol):
    collection_name: str

    def ensure_collection(self, dimension: int) -> None: ...

    def upsert_points(self, points: Sequence[PointRecord]) -> None: ...

    def delete_document(self, document_id: str) -> None: ...

    def search_points(
        self,
        query_vector: Sequence[float],
        version_id: str,
        document_ids: Sequence[str],
        limit: int,
    ) -> list[SearchHit]: ...


@dataclass(frozen=True)
class PointRecord:
    point_id: str
    vector: list[float]
    payload: dict


@dataclass(frozen=True)
class SearchHit:
    point_id: str
    score: float
    payload: dict


class SentenceTransformerEmbedder:
    def __init__(self, model_name: str) -> None:
        self.model_name = model_name
        self._model = None
        self._dimension: int | None = None

    def _load(self):
        if self._model is None:
            from sentence_transformers import SentenceTransformer

            self._model = SentenceTransformer(self.model_name)
            self._dimension = int(self._model.get_sentence_embedding_dimension())
        return self._model

    @property
    def dimension(self) -> int:
        self._load()
        assert self._dimension is not None
        return self._dimension

    def embed(self, texts: Sequence[str]) -> list[list[float]]:
        if not texts:
            return []
        model = self._load()
        vectors = model.encode(list(texts), normalize_embeddings=True)
        return [vec.tolist() for vec in vectors]


class QdrantVectorStore:
    def __init__(self, url: str, collection_name: str) -> None:
        self.collection_name = collection_name
        self._client = QdrantClient(url=url, timeout=30.0)
        self._initialized = False

    def ensure_collection(self, dimension: int) -> None:
        if self._initialized:
            return
        if not self._client.collection_exists(self.collection_name):
            self._client.create_collection(
                collection_name=self.collection_name,
                vectors_config=qmodels.VectorParams(size=dimension, distance=qmodels.Distance.COSINE),
            )
            for field in ("scholarshipId", "versionId", "documentId"):
                self._client.create_payload_index(
                    collection_name=self.collection_name,
                    field_name=field,
                    field_schema=qmodels.PayloadSchemaType.KEYWORD,
                )
        else:
            info = self._client.get_collection(self.collection_name)
            vectors_cfg = info.config.params.vectors
            existing_dim = getattr(vectors_cfg, "size", None)
            if existing_dim is not None and existing_dim != dimension:
                raise ValueError(
                    f"Collection '{self.collection_name}' dimension {existing_dim} "
                    f"does not match embedding model dimension {dimension}."
                )
        self._initialized = True

    def upsert_points(self, points: Sequence[PointRecord]) -> None:
        if not points:
            return
        qpoints = [
            qmodels.PointStruct(id=p.point_id, vector=p.vector, payload=p.payload)
            for p in points
        ]
        self._client.upsert(collection_name=self.collection_name, points=qpoints, wait=True)

    def delete_document(self, document_id: str) -> None:
        if not self._client.collection_exists(self.collection_name):
            return
        self._client.delete(
            collection_name=self.collection_name,
            points_selector=qmodels.FilterSelector(
                filter=qmodels.Filter(
                    must=[
                        qmodels.FieldCondition(
                            key="documentId",
                            match=qmodels.MatchValue(value=document_id),
                        )
                    ]
                )
            ),
            wait=True,
        )

    def search_points(
        self,
        query_vector: Sequence[float],
        version_id: str,
        document_ids: Sequence[str],
        limit: int,
    ) -> list[SearchHit]:
        if not document_ids or not self._client.collection_exists(self.collection_name):
            return []
        response = self._client.query_points(
            collection_name=self.collection_name,
            query=list(query_vector),
            query_filter=qmodels.Filter(
                must=[
                    qmodels.FieldCondition(key="versionId", match=qmodels.MatchValue(value=version_id)),
                    qmodels.FieldCondition(key="documentId", match=qmodels.MatchAny(any=list(document_ids))),
                ]
            ),
            limit=limit,
            with_payload=True,
        )
        return [
            SearchHit(point_id=str(point.id), score=float(point.score), payload=dict(point.payload or {}))
            for point in response.points
        ]
