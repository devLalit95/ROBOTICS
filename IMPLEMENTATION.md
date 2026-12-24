# Smart Scholarship Eligibility Assistant implementation

Baseline: [SRS v2.0](Smart_Scholarship_Eligibility_Assistant_SRS_v2.0.md). The initial slice follows §6 and §17.2 and implements the standalone P0 rule engine before its catalog and profile integrations.

## Stack audit

| Component | Verified on this workstation | Remaining work |
| --- | --- | --- |
| Frontend | Node 20.20.2, npm 11.19.0, installed React/Vite/MUI/Axios dependencies, HTTP 200 on port 5173, production build passed | Existing lint baseline: 167 errors and 3 warnings. Add Vitest and Playwright coverage in the relevant feature phases. |
| Backend | JDK 21 installed, Maven wrapper present, Spring Boot 3.2.0. The listener on port 8080 returned HTTP 401 for an unauthenticated /api/health request. | The inherited JAVA_HOME points at JDK 17. Set it to the JDK 21 installation for Maven. Verify application health and full student/admin flows against the revised contracts. |
| Relational database | PostgreSQL 16.16 accepts connections. Read-only query to the configured myapp database found 11 public tables. Backend tests use H2. | Existing schema uses Hibernate update. Add Flyway migrations, PostgreSQL integration tests, and demo fixtures. |
| Vector database | Docker and Compose are available. Added [infra/compose.yaml](infra/compose.yaml) for `qdrant/qdrant:latest` on ports 6333/6334. | Run `docker compose -f infra/compose.yaml up -d qdrant` for live Qdrant integration tests. |
| Python and AI | Python 3.12.3 with `ai-service/` FastAPI app, `.venv`, PyMuPDF, Qdrant client, httpx, and pytest (9 tests passing). | Install `sentence-transformers` in `.venv` and configure optional LLM keys when running live embeddings/generation. |
| API docs and storage | Existing REST controllers, with guideline metadata in the catalog. | Add springdoc, private guideline file storage and environment-specific configuration. |

## P0 module inventory

| Module | Repository baseline | Work towards v2.0 |
| --- | --- | --- |
| M01 Foundation | Spring validation and error handling, PostgreSQL runtime, H2 test config | Flyway, environment-supplied secrets, health and API error contracts, repeatable demo seeds |
| M02 Auth | Register, login, refresh, logout, current-user and password reset flows | Verify v2.0 STUDENT/ADMIN permissions, short-lived in-memory session, bootstrap and account status |
| M03 Profile | Own-profile API resolves the authenticated student and retains the existing education and finance entities | Align nullable typed v2 attributes, validation and the profile editor |
| M04 Catalog/admin | Admin workspace and versioned draft, preview, validation, publish, clone, archive and discard APIs | Uploaded evidence, normalized document requirements, remaining metadata and Flyway |
| M05 Eligibility | Java rule engine and student evaluation API using the current published version and signed-in student's profile | Complete typed profile mapping and batch recommendations |
| M06 Discovery and saves | Published catalog search, pagination, policy detail, eligibility checks, bookmarks and personalized recommendations | Explore filters and alternate sorting, plus a configurable review-age warning |
| M07 Preparation | Private version-pinned drafts, self-reported checklist, readiness gates, historical policy details and archive | Normalize policy document definitions when introducing Flyway migrations |
| M08 Knowledge | Guideline upload/download, SHA-256 deduplication, bounded async indexing lifecycle, and FastAPI/Qdrant ingestion | Live Qdrant + `sentence-transformers` smoke run |
| M09 AI | Backend deterministic query router (`POST /api/v1/assistant/query`), PII redaction, allowlist-scoped retrieval, and React assistant UI | Live LLM / Qdrant end-to-end smoke run |
| M10 Quality | `AuditEvent` logging, `GET /api/v1/health`, `GET /api/v1/admin/overview`, admin overview UI, `.env.example`, and `docs/operations.md` | PostgreSQL backup/restore drill |

## First implementation slice

- M05 and the structural part of FR-SCH-03 use the Jackson AST shape from SRS §7.5. The Java engine validates rules and evaluates structured facts locally. Evidence association and verification belong to publication in M04.
- Manual rules store the verification question in the leaf label. The optional fixed age cutoff is `cutoffDate`. A reviewed external reference uses `title`, `url`, `section` and `excerpt`.
- FR-ELG-01 through FR-ELG-04 are implemented at engine level. The engine reports condition outcomes and relevant missing/manual checks. Application-window calculation follows §7.4.
- The engine accepts partial facts and an applicationType fact. The second milestone integrates those capabilities with the API.

## Versioned catalog and student evaluation

- **FR-SCH-01–08 in part.** Admins can create and edit drafts, validate dates, evidence and rule trees, preview synthetic profiles, publish, clone and archive. Reviewed public references and inline synthetic references are supported. Publication locks the scholarship row and supersedes the previous version in the same transaction. Draft mutations require the current `lockVersion`.
- **FR-ELG-05–06.** `POST /api/v1/eligibility/evaluate` accepts `versionId` and optional `applicationType` (`FRESH` or `RENEWAL`). It reads the authenticated student's latest saved profile and returns the outcome tree and independent application-window availability. Legacy profile values without a safe equivalent in the new contract are left unknown. Recommendations use the same engine in a batch across current published versions.
- **FR-DIS-01 and detail.** `GET /api/v1/scholarships` supports `q`, `page` and `size`. Student reads resolve published versions only. Open **Browse Scholarships** at `/scholarships` to search, see the current policy, and check eligibility. The page uses the backend response directly.
- Legacy profile routes used a fixed user ID. These routes now resolve the authenticated student, and legacy JWT requests check whether the account is still enabled. The legacy profile editor still needs to move to the v2.0 profile contract.
- The new UUID catalog tables coexist with legacy scholarship records. Hibernate creates the catalog tables in development. Flyway, the PostgreSQL partial unique index and data migration remain pending. Checklist definitions are currently embedded in the policy snapshot and need normalizing before application drafts use them.

### Try the admin workflow

Sign in with an existing enabled admin account to open **Manage Scholarships** at `/admin/scholarships`. Search or filter versions by status. Choose **New scholarship** to create a draft, add reviewed source details and the rule tree, then save, validate and optionally preview it with fictional profile data. Publish after validation. Use **Clone as draft** to revise an existing policy, or **Archive** to remove a published policy from student discovery. If another admin edits a version first, the editor keeps the unsaved form and offers **Reload saved version**.

The editor uses JSON for the rule tree and document requirements. The API returns the original numeric rule values as JSON text so that opening and saving a rule keeps its exact thresholds.

To use the API directly, send the admin access token as a Bearer token and post the following sample body to `/api/v1/admin/scholarships`:

```json
{
  "slug": "sample-income-policy",
  "draft": {
    "title": "Demo income policy",
    "provider": "Demo institution",
    "academicYear": "2026-27",
    "summary": "Synthetic example for the eligibility walkthrough.",
    "providerType": "INSTITUTION",
    "provenance": "DEMO",
    "sourceTitle": "Demo guideline",
    "sourceReviewedAt": "2026-12-23",
    "demoReferenceText": "Annual family income cannot exceed INR 250,000.",
    "documentRequirementsReviewed": true,
    "documentRequirements": [],
    "rulesJson": {
      "id": "income",
      "label": "Annual family income at most INR 250,000",
      "field": "annualFamilyIncome",
      "operator": "LTE",
      "value": 250000,
      "source": {
        "title": "Demo guideline",
        "section": "Income",
        "excerpt": "Annual family income cannot exceed INR 250,000.",
        "demoReference": true
      }
    }
  }
}
```

1. Use the returned `id` as the version identifier. Call `POST /api/v1/admin/versions/{id}/validate` to check publication readiness.
2. Optional preview uses `POST /api/v1/admin/versions/{id}/preview` with `{"syntheticProfile":{"annualFamilyIncome":250000}}`.
3. Call `POST /api/v1/admin/versions/{id}/publish` with the returned `lockVersion` in the body. Sign in as a student and open **Browse Scholarships** to see the demo.
4. To revise a policy, call `POST /api/v1/admin/scholarships/{scholarshipId}/versions` with `{"cloneVersionId":"<published version UUID>"}`. Edit the new draft through `PUT /api/v1/admin/versions/{id}` with `draft` and `lockVersion`, then validate and publish it.

## Saved scholarships

- **FR-DIS-05.** Use **Save scholarship** on a published policy, then open **Saved Scholarships** at `/saved`. Saved items open the current policy, indicate when it has been revised since saving and stay visible with an archive label after it leaves discovery. Archived entries can still be removed.
- Student endpoints are `GET /api/v1/saved` with optional `page` and `size`, `PUT /api/v1/saved/{scholarshipId}`, and `DELETE /api/v1/saved/{scholarshipId}`. Save and removal are idempotent. Each bookmark belongs to the authenticated student and references the stable scholarship identity plus the policy version at the time of saving.
- The catalog detail now shows the source review date, a configurable review-age warning (`catalog.review-age-warning-days`, default 180 days), and reviewed document requirements.

## Personalized recommendations

- **FR-DIS-03.** The student dashboard previews the first four recommendations with a link to `/recommendations`. Each result shows eligibility and application-window availability separately, with a short reason and any missing profile fields. The dashboard's saved count also uses the bookmark API.
- `GET /api/v1/recommendations` is student-only. It reads the student's saved profile once per request and supports `includeClosed`, `includeUnknown`, `page` and `size`. Open and upcoming policies appear by default. A policy assessed as ineligible remains discoverable in **Browse Scholarships**.
- Ranking is applied before pagination. Potentially eligible policies come first, followed by policies requiring more information and manual verification. Within that order, open windows precede upcoming, unknown and closed windows, followed by earlier deadlines, case-insensitive title and scholarship ID.

## Application preparation

- **FR-APP-01–03.** On a published scholarship, choose **Fresh** or **Renewal** and select **Start application draft**. A repeat request opens the existing draft for the same student, policy version and application type. Open **My Applications** at `/applications` to see and filter your own drafts. The checklist stores only Available, Missing or Not sure against the document codes in that immutable policy version.
- **FR-APP-04–05 and FR-APP-08.** Each item is labelled required or optional. Only required items contribute to readiness. **Mark ready** requires an open application window, a current published policy, potential eligibility and every required document marked available. The server recalculates those gates on reads and updates and returns an invalidated ready draft to Preparing.
- **FR-APP-06–07.** Students can open the provider's official website themselves and later record an external application as self-reported, or archive their draft. Historical guidelines and completed checklists remain available to the owner. The system stores no student document files and sends no official applications.
- The owner-scoped API supports `GET|POST /api/v1/applications`, `GET /api/v1/applications/{id}`, `GET /api/v1/applications/{id}/guideline`, and `PATCH` on `/{id}/checklist/{itemId}` and `/{id}/status`. Application and checklist records are relational. Checklist labels, mandatory flags and source evidence come from the pinned version's existing reviewed JSON definitions.

## Guideline knowledge base, AI assistant, and operations (M08–M10)

- **FR-KB-01–06 (M08).** Admins attach UTF-8 TXT or text-based PDF guidelines (up to 10 MiB / 100 pages / 250,000 chars) to draft versions, trigger indexing via `POST /api/v1/admin/documents/{id}/index`, and monitor `PENDING`/`PROCESSING`/`INDEXED`/`FAILED` status. Spring Boot claims rows transactionally, runs bounded async jobs via `GuidelineIngestionClient` to `ai-service` (`POST /internal/ingest`), reconciles interrupted `PROCESSING` rows on startup, and cleans up vectors on document removal.
- **FR-AI-01–07 (M09).** Students query `POST /api/v1/assistant/query` (up to 1,000 chars) from `/assistant` with a published scholarship context selector and quick actions. `AssistantQueryService` redacts obvious email/phone/ID patterns, rejects non-current versions with `CLARIFICATION`, routes `SEARCH`/`ELIGIBILITY`/`DEADLINES`/`DOCUMENTS`/`BENEFITS` to authoritative Java services, and routes `GUIDELINE_QA` to `ai-service` (`POST /internal/retrieve`) scoped strictly to `INDEXED` documents for that published version, falling back to `EXCERPTS_ONLY` or `INSUFFICIENT_EVIDENCE` when no LLM or evidence is available.
- Local generation is available with `LLM_PROVIDER=ollama`. FastAPI requests a structured answer with citation references, and Spring Boot returns only the approved chunks cited by the model. See [local Ollama setup](docs/operations.md#local-answers-with-ollama).
- **FR-ADM-01, FR-ADM-03, FR-OPS-01–03 (M10).** `AuditService` records catalog mutations, indexing outcomes, and `AUTH_LOGIN_FAILED` events without secrets. `GET /api/v1/health` checks PostgreSQL and `ai-service` reachability, `GET /api/v1/admin/overview` exposes aggregate counts and recent errors/events to `/admin/scholarships`, and `docs/operations.md` + `.env.example` document local startup and backup/restore.

## User management

The admin **User Management** screen is at `/admin/users`. Admins can search and filter accounts, edit names and mobile numbers, and deactivate or reactivate accounts. Account status changes use the existing admin API. The page uses the same configured backend URL as sign-in.

A live Chromium test with Spring Boot and isolated PostgreSQL verified search, edits, deactivation and reactivation. The frontend build, lint for the changed management files, and all 72 backend tests passed.

## Local verification

From the repository root:

```bash
cd backend
JAVA_HOME=/usr/lib/jvm/java-21-openjdk-amd64 ./mvnw -o clean package
cd ../frontend
npm run build
npm run lint
```

Omit Maven's `-o` flag if dependencies need downloading. Run lint and build independently so each result is visible.

- Backend tests passed on Java 21 (`./mvnw -o test`, 72 tests across rule engine, catalog, bookmarks, recommendations, applications, guideline indexing, assistant routing, and audit/operations, with `GuidelineIngestionClient` and `GuidelineRetrievalClient` mocked in their integration tests).
- AI service tests passed (`cd ai-service && .venv/bin/pytest -v`, 11 tests covering ingestion auth, SHA-256 verification, PDF/TXT chunking, retrieval scope, deduplication, Ollama structured responses, and citation fallback).
- The 6 catalog integration cases also passed against a temporary PostgreSQL 16 database using Hibernate create-drop. The configured project database was used for a read-only inventory query.
- Frontend production build and ESLint for the changed frontend files passed. A Chromium smoke test with mocked API responses exercised administrator sign-in, draft validation, synthetic preview, stale-edit recovery, exact decimal round trips, publication, cloning, discard, archive, status filters and access errors.
- A second Chromium smoke test used the current Spring Boot build and an isolated PostgreSQL 16 database. It covered student sign-in, bookmarking, persistence across reload, opening the policy from Saved Scholarships, notices after policy revision and archival, and removal.
- The recommendations milestone passed a Chromium smoke test with Spring Boot and isolated PostgreSQL 16. It verified the dashboard preview, ordering, closed and unknown window filters, opening policy details, running an individual eligibility check and refreshing results after a saved profile change.
- Application preparation passed a Chromium smoke test with Spring Boot and isolated PostgreSQL 16. It covered draft creation from the catalog, checklist editing, the readiness gate, status filtering, policy replacement, self-report and archive.
- A read-only sign-in check against the existing local server on port 8080 succeeded and the current-user endpoint returned 200. The v1 catalog routes on that instance returned 500. The isolated test used separate ports and a separate database.
- A live test through Spring Boot, PostgreSQL, FastAPI, Qdrant, and local MiniLM embeddings indexed a synthetic two-page PDF. With Ollama enabled, `qwen2.5:0.5b` answered “85 percent attendance” with page 2 as its citation. With generation disabled, the same query returned approved excerpts with page 2 first.
