import uuid
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.embeddings import SearchHit
from app.main import create_app, get_embedder, get_vector_store
from app.retrieval import retrieve_guideline_evidence


class FakeEmbedder:
    model_name = "fake-mini-lm"
    dimension = 4

    def embed(self, texts):
        return [[0.5, 0.5, 0.5, 0.5] for _ in texts]


class FakeSearchStore:
    collection_name = "guideline_chunks_test"

    def __init__(self, hits: list[SearchHit]) -> None:
        self.hits = hits

    def ensure_collection(self, dimension: int) -> None:
        pass

    def upsert_points(self, points) -> None:
        pass

    def delete_document(self, document_id: str) -> None:
        pass

    def search_points(self, query_vector, version_id, document_ids, limit):
        allowed = set(document_ids)
        matched = [
            hit for hit in self.hits
            if hit.payload.get("versionId") == version_id and hit.payload.get("documentId") in allowed
        ]
        return matched[:limit]


def make_client(hits: list[SearchHit], settings: Settings | None = None):
    app = create_app()
    cfg = settings or Settings(ai_service_token="test-token", retrieval_min_score=0.3)
    app.dependency_overrides[get_settings] = lambda: cfg
    app.dependency_overrides[get_embedder] = lambda: FakeEmbedder()
    app.dependency_overrides[get_vector_store] = lambda: FakeSearchStore(hits)
    return TestClient(app)


def test_retrieve_requires_service_token():
    client = make_client([])
    resp = client.post(
        "/internal/retrieve",
        json={"question": "What is the income cap?", "versionId": str(uuid.uuid4()), "documentIds": [str(uuid.uuid4())]},
    )
    assert resp.status_code == 401


def test_retrieve_returns_excerpts_only_when_no_llm_and_filters_scope():
    version_id = str(uuid.uuid4())
    doc_allowed = str(uuid.uuid4())
    doc_other = str(uuid.uuid4())
    hits = [
        SearchHit(
            point_id=str(uuid.uuid4()),
            score=0.92,
            payload={
                "versionId": version_id,
                "documentId": doc_allowed,
                "page": 2,
                "text": "Annual family income must not exceed INR 250,000.",
            },
        ),
        # Duplicate text/locator should be deduplicated
        SearchHit(
            point_id=str(uuid.uuid4()),
            score=0.90,
            payload={
                "versionId": version_id,
                "documentId": doc_allowed,
                "page": 2,
                "text": "Annual family income must not exceed INR 250,000.",
            },
        ),
        # Below threshold should be excluded
        SearchHit(
            point_id=str(uuid.uuid4()),
            score=0.10,
            payload={
                "versionId": version_id,
                "documentId": doc_allowed,
                "page": 5,
                "text": "Irrelevant low-score snippet.",
            },
        ),
        # Out-of-scope document must never be returned
        SearchHit(
            point_id=str(uuid.uuid4()),
            score=0.99,
            payload={
                "versionId": version_id,
                "documentId": doc_other,
                "page": 1,
                "text": "Secret unapproved draft document.",
            },
        ),
    ]
    client = make_client(hits)
    resp = client.post(
        "/internal/retrieve",
        headers={"X-Service-Token": "test-token"},
        json={"question": "What is the income limit?", "versionId": version_id, "documentIds": [doc_allowed]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["mode"] == "EXCERPTS_ONLY"
    assert body["answer"] is None
    assert len(body["chunks"]) == 1
    assert body["chunks"][0]["documentId"] == doc_allowed
    assert body["chunks"][0]["page"] == 2


def test_retrieve_returns_insufficient_evidence_when_no_hits():
    client = make_client([])
    resp = client.post(
        "/internal/retrieve",
        headers={"X-Service-Token": "test-token"},
        json={"question": "What is the income limit?", "versionId": str(uuid.uuid4()), "documentIds": [str(uuid.uuid4())]},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["mode"] == "INSUFFICIENT_EVIDENCE"
    assert body["chunks"] == []


def test_retrieve_grounded_answer_and_invalid_citation_fallback():
    version_id = str(uuid.uuid4())
    doc_id = str(uuid.uuid4())
    chunk_id = str(uuid.uuid4())
    hits = [
        SearchHit(
            point_id=chunk_id,
            score=0.88,
            payload={"versionId": version_id, "documentId": doc_id, "page": 3, "text": "Income cap is INR 250,000."},
        )
    ]
    cfg = Settings(
        ai_service_token="test-token",
        retrieval_min_score=0.25,
        llm_api_url="https://llm.invalid/v1",
        llm_api_key="dummy-key",
    )
    embedder = FakeEmbedder()
    store = FakeSearchStore(hits)

    # Valid citation -> GROUNDED_ANSWER
    res_ok = retrieve_guideline_evidence(
        question="What is the income cap?",
        version_id=version_id,
        document_ids=[doc_id],
        top_k=5,
        settings=cfg,
        embedder=embedder,
        store=store,
        llm_caller=lambda q, c, s: ("The income cap is INR 250,000.", [chunk_id]),
    )
    assert res_ok.mode == "GROUNDED_ANSWER"
    assert res_ok.answer == "The income cap is INR 250,000."
    assert res_ok.citedChunkIds == [chunk_id]

    # Fabricated citation -> falls back to EXCERPTS_ONLY
    res_bad_cite = retrieve_guideline_evidence(
        question="What is the income cap?",
        version_id=version_id,
        document_ids=[doc_id],
        top_k=5,
        settings=cfg,
        embedder=embedder,
        store=store,
        llm_caller=lambda q, c, s: ("Fabricated.", [str(uuid.uuid4())]),
    )
    assert res_bad_cite.mode == "EXCERPTS_ONLY"
    assert res_bad_cite.answer is None
    assert res_bad_cite.warning is not None
