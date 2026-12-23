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
