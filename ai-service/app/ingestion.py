from __future__ import annotations

import hashlib
import re
import uuid
from dataclasses import dataclass

import pymupdf

from app.config import Settings
from app.embeddings import Embedder, PointRecord, VectorStore


class IngestionValidationError(ValueError):
    """Raised when uploaded document fails hash, format, or size validation."""


@dataclass(frozen=True)
class TextChunk:
    chunk_index: int
    text: str
    page: int | None
    line_start: int | None
    line_end: int | None


def normalize_whitespace(text: str) -> str:
    # Collapse horizontal spaces/tabs while preserving paragraph newlines and all numbers/symbols.
    lines = [re.sub(r"[ \t\r\f\v]+", " ", line).strip() for line in text.replace("\r\n", "\n").split("\n")]
    collapsed = re.sub(r"\n{3,}", "\n\n", "\n".join(lines))
    return collapsed.strip()


def _estimate_tokens(text: str) -> int:
    return len(text.split())


def _split_large_paragraph(paragraph: str, max_tokens: int, overlap_tokens: int) -> list[str]:
    words = paragraph.split()
    if len(words) <= max_tokens:
        return [paragraph]
    step = max(1, max_tokens - overlap_tokens)
    parts: list[str] = []
    start = 0
    while start < len(words):
        end = min(len(words), start + max_tokens)
        parts.append(" ".join(words[start:end]))
        if end == len(words):
            break
        start += step
    return parts


def _chunk_paragraphs(paragraphs: list[str], max_tokens: int, overlap_tokens: int) -> list[str]:
    chunks: list[str] = []
    current_parts: list[str] = []
    current_tokens = 0

    for raw_para in paragraphs:
        for para in _split_large_paragraph(raw_para, max_tokens, overlap_tokens):
            para_tokens = _estimate_tokens(para)
            if current_parts and current_tokens + para_tokens > max_tokens:
                chunks.append("\n\n".join(current_parts))
                # Carry overlap from the tail of the previous chunk.
                overlap_words = "\n\n".join(current_parts).split()[-overlap_tokens:] if overlap_tokens > 0 else []
                current_parts = [" ".join(overlap_words)] if overlap_words else []
                current_tokens = len(overlap_words)
            current_parts.append(para)
            current_tokens += para_tokens

    if current_parts:
        chunks.append("\n\n".join(current_parts))
    return chunks


def extract_pdf_chunks(file_bytes: bytes, settings: Settings) -> list[TextChunk]:
    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise IngestionValidationError("Invalid or unreadable PDF file.") from exc

    try:
        if doc.page_count == 0 or doc.page_count > settings.max_pdf_pages:
            raise IngestionValidationError(f"PDF must have between 1 and {settings.max_pdf_pages} pages.")

        total_chars = 0
        chunks: list[TextChunk] = []
        chunk_index = 0
        for page_idx in range(doc.page_count):
            page_text = normalize_whitespace(doc[page_idx].get_text("text"))
            if not page_text:
                continue
            total_chars += len(page_text)
            if total_chars > settings.max_extracted_chars:
                raise IngestionValidationError(
                    f"Extracted text exceeds {settings.max_extracted_chars} character limit."
                )
            paragraphs = [p.strip() for p in re.split(r"\n\s*\n", page_text) if p.strip()]
            for piece in _chunk_paragraphs(paragraphs, settings.chunk_tokens, settings.chunk_overlap_tokens):
                chunks.append(
                    TextChunk(
                        chunk_index=chunk_index,
                        text=piece,
                        page=page_idx + 1,
                        line_start=None,
                        line_end=None,
                    )
                )
                chunk_index += 1

        if not chunks:
            raise IngestionValidationError("PDF contains no extractable text.")
        return chunks
    finally:
        doc.close()


def extract_txt_chunks(file_bytes: bytes, settings: Settings) -> list[TextChunk]:
    try:
        raw_text = file_bytes.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise IngestionValidationError("TXT guideline must be valid UTF-8.") from exc

    lines = raw_text.replace("\r\n", "\n").split("\n")
    normalized_lines = [re.sub(r"[ \t\r\f\v]+", " ", line).strip() for line in lines]
    total_chars = sum(len(line) for line in normalized_lines)
    if total_chars == 0:
        raise IngestionValidationError("TXT guideline contains no extractable text.")
    if total_chars > settings.max_extracted_chars:
        raise IngestionValidationError(
            f"Extracted text exceeds {settings.max_extracted_chars} character limit."
        )

    chunks: list[TextChunk] = []
    chunk_index = 0
    current_lines: list[tuple[int, str]] = []
    current_tokens = 0

    for idx, line in enumerate(normalized_lines, start=1):
        if not line:
            continue
        line_tokens = _estimate_tokens(line)
        if current_lines and current_tokens + line_tokens > settings.chunk_tokens:
            text = "\n".join(text for _, text in current_lines)
            chunks.append(
                TextChunk(
                    chunk_index=chunk_index,
                    text=text,
                    page=None,
                    line_start=current_lines[0][0],
                    line_end=current_lines[-1][0],
                )
            )
            chunk_index += 1
            # Retain trailing lines up to overlap token budget.
            overlap: list[tuple[int, str]] = []
            overlap_tokens = 0
            for prev_idx, prev_text in reversed(current_lines):
                t = _estimate_tokens(prev_text)
                if overlap and overlap_tokens + t > settings.chunk_overlap_tokens:
                    break
                overlap.insert(0, (prev_idx, prev_text))
                overlap_tokens += t
            current_lines = overlap
            current_tokens = overlap_tokens

        current_lines.append((idx, line))
        current_tokens += line_tokens

    if current_lines:
        chunks.append(
            TextChunk(
                chunk_index=chunk_index,
                text="\n".join(text for _, text in current_lines),
                page=None,
                line_start=current_lines[0][0],
                line_end=current_lines[-1][0],
            )
        )
    return chunks


def deterministic_point_id(document_id: str, sha256: str, chunk_index: int) -> str:
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"{document_id}:{sha256}:{chunk_index}"))


_GUIDELINE_KEYWORDS = re.compile(
    r"scholarship|fellowship|grant|award|stipend|student|eligib|income|marks|"
    r"academic|application|apply|apply online|deadline|document|required|"
    r"benefit|tuition|maintenance|merit|caste|domicile|percentage|course|institution",
    re.IGNORECASE,
)


def validate_guideline_relevance(chunks: list[TextChunk]) -> None:
    """Reject uploads whose text does not look like scholarship guideline content."""
    text = "\n".join(chunk.text for chunk in chunks)
    hits = len(_GUIDELINE_KEYWORDS.findall(text))
    words = len(text.split())
    # Require both topical vocabulary and a minimum density so unrelated
    # documents (resumes, invoices, random PDFs) are rejected.
    if words < 30 or hits < 3:
        raise IngestionValidationError(
            "This document does not appear to contain scholarship guideline content. "
            "Upload the official policy/guideline PDF or TXT for this scholarship."
        )


def ingest_document(
    *,
    scholarship_id: str,
    version_id: str,
    document_id: str,
    expected_sha256: str,
    mime_type: str,
    file_bytes: bytes,
    settings: Settings,
    embedder: Embedder,
    store: VectorStore,
) -> int:
    if not file_bytes or len(file_bytes) > settings.max_file_bytes:
        raise IngestionValidationError(f"File must be between 1 byte and {settings.max_file_bytes} bytes.")

    actual_sha256 = hashlib.sha256(file_bytes).hexdigest()
    if actual_sha256.lower() != expected_sha256.lower():
        raise IngestionValidationError("Uploaded file SHA-256 does not match expected digest.")

    if mime_type == "application/pdf":
        chunks = extract_pdf_chunks(file_bytes, settings)
    elif mime_type == "text/plain":
        chunks = extract_txt_chunks(file_bytes, settings)
    else:
        raise IngestionValidationError(f"Unsupported mimeType: {mime_type}")

    validate_guideline_relevance(chunks)

    store.ensure_collection(embedder.dimension)
    vectors = embedder.embed([chunk.text for chunk in chunks])

    points = [
        PointRecord(
            point_id=deterministic_point_id(document_id, actual_sha256, chunk.chunk_index),
            vector=vector,
            payload={
                "scholarshipId": scholarship_id,
                "versionId": version_id,
                "documentId": document_id,
                "sha256": actual_sha256,
                "chunkIndex": chunk.chunk_index,
                "page": chunk.page,
                "lineStart": chunk.line_start,
                "lineEnd": chunk.line_end,
                "text": chunk.text,
                "embeddingModel": embedder.model_name,
            },
        )
        for chunk, vector in zip(chunks, vectors, strict=True)
    ]

    try:
        # Remove any stale points from prior attempts for this document before writing.
        store.delete_document(document_id)
        store.upsert_points(points)
    except Exception:
        try:
            store.delete_document(document_id)
        except Exception:
            pass
        raise

    return len(points)
