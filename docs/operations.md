# Operations, Backup, and Recovery

## Local stack startup

1. **Qdrant vector database**
   ```bash
   docker compose -f infra/compose.yaml up -d qdrant
   ```
2. **Python AI service**
   ```bash
   cd ai-service
   .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
3. **Spring Boot backend**
   ```bash
   cd backend
   JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 ./mvnw spring-boot:run
   ```
4. **Frontend**
   ```bash
   cd frontend
   npm run dev
   ```

Health check: `GET /api/health` returns database and AI service status (`200` when PostgreSQL is reachable; `503` if PostgreSQL is down).

### Local answers with Ollama

Keep Ollama, Qdrant, and FastAPI on loopback for local development. With Ollama running, install the local model with `ollama pull qwen2.5:0.5b`. Set these variables in `ai-service/.env` or in the environment of the FastAPI process, then restart FastAPI.

```dotenv
LLM_PROVIDER=ollama
LLM_API_URL=http://127.0.0.1:11434
LLM_MODEL=qwen2.5:0.5b
```

Ollama receives the redacted question and retrieved policy excerpts. It needs no API key. If generation fails or returns invalid citations, the assistant shows retrieved excerpts. Leave the LLM settings unset for retrieval-only operation. If you increase `LLM_TIMEOUT_SECONDS` for a slow local machine, set `AI_SERVICE_RETRIEVAL_TIMEOUT_SECONDS` on Spring Boot higher than the model timeout so it can receive the fallback response.

To verify the full flow, attach a synthetic two-page PDF to a draft, index it, and publish the policy. Ask the assistant about a requirement found only on the second page. The response should link to that page and preserve any numbers from the source.

## Backup and restoration (FR-OPS-03)

PostgreSQL and the private guideline storage directory (`GUIDELINE_STORAGE_DIR`, default `./data/guidelines`) are authoritative. Qdrant is a rebuildable search index.

### Backup
```bash
pg_dump -U lalit -Fc myapp > backup_$(date +%F).dump
tar -czf guidelines_$(date +%F).tar.gz backend/data/guidelines
```

### Restore
1. Restore PostgreSQL and guideline files:
   ```bash
   pg_restore -U lalit -d myapp --clean --if-exists backup_YYYY-MM-DD.dump
   tar -xzf guidelines_YYYY-MM-DD.tar.gz -C .
   ```
2. Start Qdrant, `ai-service`, and the backend.
3. Re-index published guideline documents from **Manage Scholarships** (`/admin/scholarships`) or `POST /api/v1/admin/documents/{id}/index`.
