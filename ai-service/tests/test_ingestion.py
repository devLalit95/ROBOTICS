import hashlib
import uuid

import pymupdf
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.embeddings import PointRecord
from app.main import create_app, get_embedder, get_vector_store


class FakeEmbedder:
    model_name = "fake-mini-lm"
    dimension = 4

    def embed(self, texts):
        return [[0.1, 0.2, 0.3, float(i + 1)] for i, _ in enumerate(texts)]


class FakeVectorStore:
    collection_name = "guideline_chunks_test"

    def __init__(self, fail_on_upsert: bool = False) -> None:
        self.points: dict[str, PointRecord] = {}
        self.fail_on_upsert = fail_on_upsert
        self.ensured_dimensions: list[int] = []

    def ensure_collection(self, dimension: int) -> None:
        self.ensured_dimensions.append(dimension)

    def upsert_points(self, points) -> None:
        if self.fail_on_upsert:
            raise RuntimeError("Simulated Qdrant write failure")
        for point in points:
            self.points[point.point_id] = point

    def delete_document(self, document_id: str) -> None:
        to_delete = [pid for pid, rec in self.points.items() if rec.payload.get("documentId") == document_id]
        for pid in to_delete:
            del self.points[pid]


def make_client(store: FakeVectorStore | None = None, settings: Settings | None = None):
    app = create_app()
    fake_store = store or FakeVectorStore()
    fake_embedder = FakeEmbedder()
    cfg = settings or Settings(_env_file=None, ai_service_token="test-token", chunk_tokens=15, chunk_overlap_tokens=3)
    app.dependency_overrides[get_settings] = lambda: cfg
    app.dependency_overrides[get_embedder] = lambda: fake_embedder
    app.dependency_overrides[get_vector_store] = lambda: fake_store
    return TestClient(app), fake_store


def make_pdf(pages: list[str]) -> bytes:
    doc = pymupdf.open()
    for text in pages:
        page = doc.new_page()
        page.insert_text((72, 72), text)
    data = doc.tobytes()
    doc.close()
    return data


def test_health_and_auth():
    client, _ = make_client()
    assert client.get("/health").json() == {"status": "ok"}

    payload = b"Annual family income at most INR 250000.\n"
    sha = hashlib.sha256(payload).hexdigest()
    resp = client.post(
        "/internal/ingest",
        data={
            "scholarshipId": str(uuid.uuid4()),
            "versionId": str(uuid.uuid4()),
            "documentId": str(uuid.uuid4()),
            "sha256": sha,
            "mimeType": "text/plain",
        },
        files={"file": ("policy.txt", payload, "text/plain")},
    )
    assert resp.status_code == 401

    resp_bad = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "wrong-token"},
        data={
            "scholarshipId": str(uuid.uuid4()),
            "versionId": str(uuid.uuid4()),
            "documentId": str(uuid.uuid4()),
            "sha256": sha,
            "mimeType": "text/plain",
        },
        files={"file": ("policy.txt", payload, "text/plain")},
    )
    assert resp_bad.status_code == 401


def test_sha256_mismatch_rejected():
    client, _ = make_client()
    payload = b"Scholarship eligibility guideline."
    resp = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "test-token"},
        data={
            "scholarshipId": str(uuid.uuid4()),
            "versionId": str(uuid.uuid4()),
            "documentId": str(uuid.uuid4()),
            "sha256": "0" * 64,
            "mimeType": "text/plain",
        },
        files={"file": ("policy.txt", payload, "text/plain")},
    )
    assert resp.status_code == 400
    assert "SHA-256" in resp.json()["detail"]


def test_txt_ingestion_preserves_line_spans_and_numbers_and_is_idempotent():
    client, store = make_client()
    lines = [
        "1. Annual family income must not exceed INR 250000 for fresh applicants.",
        "2. Minimum CGPA required is 7.50 on a 10.0 scale in the previous semester.",
        "3. Domicile must be Maharashtra and enrollment must be full-time.",
        "4. Submit income certificate issued on or after 2026-04-01.",
    ]
    payload = "\n".join(lines).encode("utf-8")
    sha = hashlib.sha256(payload).hexdigest()
    doc_id = str(uuid.uuid4())
    data = {
        "scholarshipId": str(uuid.uuid4()),
        "versionId": str(uuid.uuid4()),
        "documentId": doc_id,
        "sha256": sha,
        "mimeType": "text/plain",
    }

    resp = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "test-token"},
        data=data,
        files={"file": ("policy.txt", payload, "text/plain")},
    )
    assert resp.status_code == 200
    body = resp.json()
    assert body["chunkCount"] >= 2
    assert body["embeddingModel"] == "fake-mini-lm"
    assert body["vectorDimension"] == 4
    first_ids = set(store.points.keys())
    assert len(first_ids) == body["chunkCount"]

    for rec in store.points.values():
        assert rec.payload["page"] is None
        assert rec.payload["lineStart"] >= 1
        assert rec.payload["lineEnd"] >= rec.payload["lineStart"]
        assert rec.payload["documentId"] == doc_id

    combined_text = "\n".join(rec.payload["text"] for rec in store.points.values())
    assert "250000" in combined_text
    assert "7.50" in combined_text

    # Re-ingesting must produce the exact same deterministic point IDs with no duplicates.
    resp2 = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "test-token"},
        data=data,
        files={"file": ("policy.txt", payload, "text/plain")},
    )
    assert resp2.status_code == 200
    assert set(store.points.keys()) == first_ids


def test_pdf_ingestion_preserves_page_boundaries_and_delete():
    client, store = make_client()
    pdf_bytes = make_pdf([
        "Scholarship eligibility: annual family income limit is INR 300000 "
        "for applicants enrolled in recognized institutions.",
        "Renewal requires 60 percent marks in the previous year and a "
        "valid income certificate issued after 2026-04-01.",
    ])
    sha = hashlib.sha256(pdf_bytes).hexdigest()
    doc_id = str(uuid.uuid4())

    resp = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "test-token"},
        data={
            "scholarshipId": str(uuid.uuid4()),
            "versionId": str(uuid.uuid4()),
            "documentId": doc_id,
            "sha256": sha,
            "mimeType": "application/pdf",
        },
        files={"file": ("policy.pdf", pdf_bytes, "application/pdf")},
    )
    assert resp.status_code == 200
    pages = sorted(rec.payload["page"] for rec in store.points.values())
    assert set(pages) == {1, 2}
    assert all(rec.payload["lineStart"] is None for rec in store.points.values())

    del_resp = client.delete(
        f"/internal/documents/{doc_id}",
        headers={"X-Service-Token": "test-token"},
    )
    assert del_resp.status_code == 200
    assert del_resp.json()["deleted"] is True
    assert store.points == {}


def test_unrelated_document_rejected():
    client, _ = make_client()
    payload = b"Meeting notes: lunch order, parking validation and room booking for Friday.\n"
    sha = hashlib.sha256(payload).hexdigest()
    resp = client.post(
        "/internal/ingest",
        headers={"X-Service-Token": "test-token"},
        data={
            "scholarshipId": str(uuid.uuid4()),
            "versionId": str(uuid.uuid4()),
            "documentId": str(uuid.uuid4()),
            "sha256": sha,
            "mimeType": "text/plain",
        },
        files={"file": ("notes.txt", payload, "text/plain")},
    )
    assert resp.status_code == 400
    assert "scholarship guideline" in resp.json()["detail"]


def test_upsert_failure_cleans_up_and_raises():
    store = FakeVectorStore(fail_on_upsert=True)
    client, _ = make_client(store=store)
    payload = (
        b"Scholarship guideline: eligibility rules, income limits, required "
        b"documents, application deadlines and renewal conditions for students "
        b"applying to this post-matric award scheme at recognized institutions. "
        b"Applicants must submit the income certificate, caste certificate, "
        b"domicile certificate, previous year marksheet and a passport size "
        b"photograph before the deadline.\n"
    )
    sha = hashlib.sha256(payload).hexdigest()
    try:
        client.post(
            "/internal/ingest",
            headers={"X-Service-Token": "test-token"},
            data={
                "scholarshipId": str(uuid.uuid4()),
                "versionId": str(uuid.uuid4()),
                "documentId": str(uuid.uuid4()),
                "sha256": sha,
                "mimeType": "text/plain",
            },
            files={"file": ("policy.txt", payload, "text/plain")},
        )
        assert False, "Expected exception on upsert failure"
    except RuntimeError:
        assert store.points == {}
