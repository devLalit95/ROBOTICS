# Software Requirements Specification (SRS)
# Smart Scholarship Eligibility Assistant

**Version:** 2.0 — Implementation baseline  
**Prepared for:** MCA academic project  
**Course context:** MSE-1: Robotic Agentic Automation (RAA), Department of Computer Applications  
**Document status:** Proposed development specification  
**Revision:** 23 December 2026  
**Primary audience:** Developer, project team, project supervisor, and coding agents

> **Implementation mandate:** Build a working, explainable scholarship discovery and application-preparation system using manually curated scholarship information and approved guideline documents. The MVP shall not integrate any scholarship portal, external scholarship-data API, web scraper, RPA robot, or UiPath workflow. All application preparation takes place inside this product; it does not submit an official application.

---

## 1. Introduction and product vision

### 1.1 Purpose

The Smart Scholarship Eligibility Assistant (SSEA) helps students identify scholarship opportunities, determine their potential eligibility, understand the requirements, and prepare an application checklist before visiting the official scholarship website themselves.

Scholarship information is often distributed across guideline PDFs, institutional notices and websites. Students must interpret eligibility criteria, compare their academic and financial details, identify missing documents and remember deadlines. SSEA consolidates a deliberately limited, administrator-curated collection of scholarships into a single searchable and understandable platform.

Three components form the technical identity:

1. **Structured scholarship catalog:** approved, versioned data that can be searched, filtered and compared.
2. **Deterministic eligibility engine:** credible, explainable decisions using structured criteria and student profiles.
3. **Document-grounded AI assistant:** interprets approved scholarship guidelines, retrieves evidence, answers questions and explains the rule engine output without overriding it.

### 1.2 Objectives

- Reduce the effort required to discover relevant scholarships.
- Provide personalized recommendations from the local scholarship database.
- Distinguish ineligibility from missing information and manual verification requirements.
- Display source evidence, eligibility conditions, benefits, deadlines and required documents.
- Let administrators maintain the knowledge base without changing source code.
- Provide source-grounded natural-language assistance with graceful fallback when AI is unavailable.
- Help students prepare and track their own applications, without impersonating a scholarship provider.
- Deliver a demonstrable, maintainable MVP with minimal infrastructure.

### 1.3 Success definition

A student can register, build a profile, discover scholarships, obtain a reproducible eligibility result, inspect supporting guidelines, save an opportunity, prepare a document checklist and mark an application as ready. An administrator can add, validate and publish a scholarship without changing code. The AI assistant can answer a guideline question with a verifiable citation, while all core student and administration functions remain usable if AI is disabled.

The course title is preserved from the original SRS; the revised system does **not** claim to perform robotic process automation. The team should confirm with its academic supervisor that the AI/RAG and controlled tool-routing approach meets the course rubric.

## 2. Scope and implementation priorities

### 2.1 Mandatory MVP (P0)

| Capability | Required deliverable |
|---|---|
| Authentication | Student registration, login, logout, admin access |
| Student profile | Demographic, academic, income and optional eligibility attributes |
| Catalog | Manually maintained scholarship records, rules, documents, deadlines, source references |
| Eligibility | Safe configurable rule evaluation with per-condition reasons |
| Discovery | Personalized matches, basic search, filters, scholarship detail |
| Saved items | Bookmark and remove scholarship opportunities |
| Preparation | Document availability checklist and internal application draft |
| Administration | Draft, edit, validate, publish, archive; minimal administrative counts |
| Knowledge base | Text-based PDF/TXT upload, parsing, chunking, vector indexing |
| AI assistance | Rule/catalog routing and evidence-grounded Q&A; deterministic fallback |
| Engineering | Validation, ownership checks, migrations, test fixtures, documentation |

### 2.2 Enhancements only after P0 passes (P1)

- Side-by-side scholarship comparison (maximum three schemes).
- What-if evaluation with temporary inputs that never alter the stored student profile.
- In-app deadline reminder badges or notification records.
- AI-assisted draft extraction from a guideline (never automatic publication).
- Hindi response mode where provider and quality permit.
- Application checklist document issue/expiry metadata, where the guideline defines validity.

### 2.3 Explicitly out of scope (P2 / future)

- UiPath, RPA, browser automation, simulated external portals and automated form submission.
- Government API access, automatic web crawling, scraping and real-time source synchronization.
- Official application approval, payment, scholarship disbursement or PFMS tracking.
- Student identity verification, Aadhaar numbers, bank account details and real sensitive document uploads.
- OCR for scanned images, DOCX parsing, certificate authenticity verification.
- PDF/Excel application export, advanced reporting, SMS/email reminders, mobile app.
- Redis, message broker, API gateway, authentication microservice, multi-agent frameworks.
- ML-based eligibility scoring, automated approval and intelligent ranking learned from personal data.

**Scope control:** P1/P2 features shall not block the MVP. Do not add dependencies or implement out-of-scope modules unless the product owner explicitly changes the scope.

## 3. Users and authorization

| Action | Guest | Student | Admin |
|---|---:|---:|---:|
| Login/register as student | Yes | — | — |
| View approved catalog | Optional landing preview only | Yes | Yes |
| Manage own profile, saves, checklist and drafts | No | Own only | No access to private student details |
| Evaluate eligibility and use assistant | No | Yes | Preview using synthetic profile only |
| Read approved source documents | No | Yes | Yes |
| Upload and manage guideline documents | No | No | Yes |
| Edit scholarship draft/rules | No | No | Yes |
| Validate, publish, archive | No | No | Yes |
| View aggregate system counts and ingestion status | No | No | Yes |

- Roles: `STUDENT` and `ADMIN`.
- Registration always sets `STUDENT`; ignore/reject client-specified roles.
- Administrators are provisioned by a secure seed/bootstrap command, not public registration.
- No separate staff, teacher, reviewer, super-admin or RPA agent roles.
- All ownership checks occur in the backend, not merely hidden frontend navigation.

## 4. Assumptions, constraints and product terminology

### 4.1 Data availability

There are no actual external scholarship-data APIs available to the project. An administrator manually enters data from lawfully obtained public guideline documents and permitted official references. The system stores the reference; it does not automatically contact the website. The initial catalog target is 10–20 scholarships or demonstration policies with a representative variety of rule types; this is a data preparation target, not a claim that those schemes currently exist or are open.

- Real scholarship entries need a traceable official source and human verification.
- Synthetic/demo records must have an explicit `DEMO` provenance flag and visible label. Do not label invented deadlines, benefits or criteria as real government information.
- Information not supplied by the source is recorded as unknown, not invented by the developer or LLM.
- The initial catalog may be limited to the most useful categories and regions for the demonstration.
- No third-party data integration is required to complete the project.

### 4.2 AI availability

A language-model provider can be configured if a usable API key is available. This is a separate dependency from scholarship-data APIs. Local embeddings and Qdrant are the default RAG infrastructure. If no model API is available, return relevant approved excerpts and structured results without claiming to generate an LLM answer. No live web browsing or tool-based government portal access is part of the AI service.

### 4.3 Terminology

- **Scholarship:** stable identity for a scheme.
- **Scholarship version:** academic-year-specific snapshot of approved policy and source references.
- **Eligibility:** fit against the verified criteria, not a promise of approval.
- **Application availability:** whether the local record indicates the application window is upcoming, open, closed or unknown.
- **Readiness:** whether the student's checklist and required profile details are complete; not document verification.
- **Application draft:** private internal preparation record, not an official submission.
- **Guideline document:** administrator-provided policy source; not a student's certificate.

## 5. Architecture and technology stack

### 5.1 Logical architecture

```mermaid
flowchart TD
    S[Student] --> UI[React + Vite + Material UI]
    A[Admin] --> UI
    UI -->|REST / JWT| B[Spring Boot modular monolith]
    B --> DB[(PostgreSQL: source of truth)]
    B --> FS[Private guideline file directory]
    B --> E[Deterministic eligibility engine]
    B -->|Internal authenticated HTTP| AI[Python FastAPI RAG service]
    AI --> Q[(Qdrant)]
    AI --> EM[Local sentence embedding model]
    AI --> LLM[Optional configured LLM provider]
    E --> B
```

The Spring Boot backend owns application state, security, validation, source selection, rule evaluation and API responses. The Python service owns text extraction, chunking, embedding, retrieval and optional model calls. It is not publicly accessible and cannot mutate scholarships, profiles or eligibility outcomes.

### 5.2 Stack

| Layer | Technology / packages | Rationale |
|---|---|---|
| Frontend | React, Vite, React Router, Material UI, Axios | One simple component system and REST client |
| Backend | Java 21, Spring Boot 3.x compatible release, Spring Web, Spring Security, Spring Data JPA, Bean Validation | Existing Java skills, modular monolith |
| JWT | One maintained JWT library; short-lived signed access token | Simple role authorization |
| Data | PostgreSQL, Flyway migrations | Relational integrity and JSONB rules |
| API docs | springdoc OpenAPI | Direct developer testing and API contract |
| AI service | Python, FastAPI, Pydantic, PyMuPDF, sentence-transformers, Qdrant client | Dedicated document/RAG workload |
| Storage | Configured local non-public directory | No object-storage account needed for MVP |
| Build | Maven wrapper, npm | Reproducible setup |
| Test | JUnit 5, Spring Boot Test, Testcontainers or test PostgreSQL, pytest, Vitest, Playwright smoke tests | Focused tests |
| Environment | Docker Compose for PostgreSQL/Qdrant; local apps or containerized apps as needed | Minimal setup |

Pin compatible dependency versions in lockfiles and build files after verifying the actual project's runtime. Do not use both Material UI and another design system. Do not create gateway, Kafka, Redis or separate auth services.

### 5.3 Trust boundaries and deployment

- React sends requests only to Spring Boot.
- Spring Boot authenticates public requests and verifies every resource ID.
- FastAPI listens only on private network/localhost, uses a service token, and rejects unauthenticated calls.
- Spring Boot sends a question and a scoped set of approved version/document IDs, or public policy text; it does not send private profile information to the LLM.
- Database, vector store and file storage are not exposed to end users.
- Core platform must start and work without FastAPI, Qdrant or an LLM API key.
- Store secrets in environment variables, never in Git. Provide `.env.example` with placeholders.

### 5.4 Repository structure

```text
smart-scholarship/
  frontend/
    src/
      app/                  # routes, layout, auth provider
      features/
        auth/
        profile/
        catalog/
        eligibility/
        saved/
        applications/
        assistant/
        admin/
      components/           # genuinely shared UI
      api/                  # Axios client, response/error parsing
      tests/
  backend/
    src/main/java/.../
      common/               # exceptions, dates, API errors
      auth/
      profile/
      scholarship/
      eligibility/
      saved/
      application/
      knowledge/
      assistant/
      admin/
      audit/
    src/main/resources/db/migration/
    src/test/
  ai-service/
    app/
      main.py
      config.py
      schemas.py
      ingestion.py
      embeddings.py
      retrieval.py
      generation.py
      security.py
    tests/
  infra/
    compose.yaml
  docs/
    srs.md
    api.md
    sample-data/
  .env.example
  README.md
```

Backend packages are organized by business feature; each package includes controller, service, repository, entity and DTO where necessary. Avoid duplicate service layers or abstractions without a concrete requirement.

## 6. Module map and development order

| Module | Responsibility | Depends on | Priority |
|---|---|---|---|
| M01 Platform foundation | Migrations, validation, errors, security skeleton | None | P0 |
| M02 Authentication | Registration, login, roles, session | M01 | P0 |
| M03 Student profile | Academic and financial attributes | M02 | P0 |
| M04 Scholarship catalog/admin | Drafts, rules, documents, publishing | M01, M02 | P0 |
| M05 Eligibility engine | Evaluate approved JSON rules | M03, M04 | P0 |
| M06 Discovery & saving | Search/filter/recommend/detail/bookmark | M04, M05 | P0 |
| M07 Application preparation | Checklist and private drafts | M03–M06 | P0 |
| M08 Knowledge ingestion | Parse/index approved guideline documents | M04 | P0 |
| M09 AI assistant | Catalog and eligibility routing; RAG | M05, M06, M08 | P0 |
| M10 Quality & operations | Audit, security, tests, deployment | All | P0 |

Start M05 as a pure Java module with tests even before the frontend is complete. M08 can be developed after the catalog data model is stable. Implement a single complete vertical slice before styling every page.

## 7. Detailed functional requirements

Each requirement uses a stable ID, a requirement statement and observable acceptance criteria. Unless explicitly marked P1, requirements are P0.

### M01 — Platform foundation

| ID | Functional requirement | Acceptance |
|---|---|---|
| FR-BASE-01 | Create PostgreSQL schema through versioned Flyway migrations. | Fresh database starts with all required tables, constraints and indexes; restart does not duplicate data. |
| FR-BASE-02 | Return consistent JSON data and errors. | Invalid body produces 400 validation errors; unauthenticated request 401; forbidden 403; missing resource 404; conflict 409; service unavailable 503 only where relevant. |
| FR-BASE-03 | Provide health endpoints and environment configuration. | Backend health and database checks work even with AI stopped; AI capability is reported separately. |
| FR-BASE-04 | Provide safe demo fixtures behind a development profile. | Demo data is labelled and seed is repeatable; no real student identity data in Git. |

### M02 — Authentication and authorization

| ID | Requirement | Acceptance |
|---|---|---|
| FR-AUTH-01 | Register with name, email and password. Mobile is optional and not required for eligibility. | Valid unique email creates STUDENT; duplicate email rejected; invalid password/email rejected. |
| FR-AUTH-02 | Authenticate with email/password, return short-lived JWT and current user summary. | Correct credentials work; incorrect credentials return generic 401; password never returned. |
| FR-AUTH-03 | Enforce role permissions and account status on every protected endpoint. | Student cannot publish, upload policy sources or inspect other student data; disabled accounts denied. |
| FR-AUTH-04 | Logout clears client session. | UI returns to login; expired/invalid token rejected; any previously copied access token expires within configured TTL. |
| FR-AUTH-05 | Provide current-user endpoint. | GET /auth/me returns ID, name, role and email for authenticated user only. |

Implementation: normalize email by trim/lowercase; password minimum 10 and maximum 72 bytes when using bcrypt; bcrypt cost selected through local benchmarking (initial 12). JWT access token TTL 30 minutes, no refresh-token subsystem initially; re-login after expiry. Keep access token in memory, not localStorage; browser refresh can require re-login. Separate frontend/backend localhost origins allowlisted for development; HTTPS in deployed environments.

### M03 — Student profile

| ID | Requirement | Acceptance |
|---|---|---|
| FR-PRO-01 | Create/update own profile, allowing incomplete details. | Student can save partial profile and edit later; missing attributes remain null rather than fabricated defaults. |
| FR-PRO-02 | Record current studies and relevant academic marks. | Valid level/course/year/percentage/CGPA accepted; percentage outside 0–100 rejected; CGPA must fit declared scale. |
| FR-PRO-03 | Record optional income/category/domicile and other rule attributes. | Negative income/future DOB rejected; user may decline sensitive information and receive UNKNOWN where needed. |
| FR-PRO-04 | Display profile missing fields for a selected scheme. | Only relevant missing fields from unresolved rule conditions are suggested, with link to profile. |
| FR-PRO-05 | Reflect profile edits immediately in subsequent evaluations. | Changing income or marks changes result on next evaluation; no stale cached eligibility. |

**Field contract** (nullable unless required by account; enum values defined in common constants):

| Field | Type | Validation/use |
|---|---|---|
| fullName | string | 2–100 chars; account owns canonical name; profile DTO reads account name and updates it transactionally when edited |
| dateOfBirth | LocalDate | Not in future; derive age at rule evaluation date |
| gender | enum/null | Optional: FEMALE, MALE, OTHER, PREFER_NOT_TO_SAY (maps to unknown for restricted rules) |
| category | enum/null | GENERAL, OBC, SC, ST, EWS, OTHER, PREFER_NOT_TO_SAY (unknown) |
| residenceState | state code/null | Canonical India state/UT codes; separate from domicile |
| domicileState | state code/null | Do not infer from residence |
| disabilityStatus | boolean/null | Null means unknown; no medical details collected |
| annualFamilyIncome | decimal/null | INR whole rupees, >= 0; zero is a valid explicitly entered value |
| educationLevel | enum/null | SECONDARY, SENIOR_SECONDARY, DIPLOMA, UNDERGRADUATE, POSTGRADUATE, DOCTORAL, OTHER |
| courseCode | string/null | Controlled common course codes e.g. BCA, MCA, BTECH, OTHER; optional free-text course label when OTHER |
| institutionName | string/null | Max 150 chars |
| institutionType | enum/null | GOVERNMENT, GOVERNMENT_AIDED, PRIVATE, OTHER |
| academicYear | string/null | Format YYYY-YY; consecutive years |
| studyYear | integer/null | 1–10 |
| tenthPercent, twelfthPercent, graduationPercent, currentPercent | decimal/null | 0–100 inclusive |
| currentCgpa, cgpaScale | decimal/null | Both present or both null; scale > 0; 0 <= CGPA <= scale |
| receivesOtherScholarship | boolean/null | True/false/unknown |
| applicationType | enum/null | FRESH or RENEWAL; optionally override at evaluation/application level |

Simple profile uses one current education record embedded in student_profile; do not add a complex unlimited academic history table for the MVP.

### M04 — Scholarship catalog and administration

| ID | Requirement | Acceptance |
|---|---|---|
| FR-SCH-01 | Admin creates a stable scholarship and initial version draft. | Draft does not appear to students until publication. |
| FR-SCH-02 | Admin manages title, provider, description, benefits, academic year, application dates, reference URL and required-document definitions. | Input validation rejects reversed date ranges and invalid fields; unknown dates/benefits are supported. |
| FR-SCH-03 | Admin configures rules via simple condition editor backed by JSON AST; advanced JSON editor allowed if validated. | Invalid field/operator/type/nesting is rejected; no Java expressions or arbitrary code accepted. |
| FR-SCH-04 | Admin uploads and associates guideline PDF/TXT with draft version or explicitly records a public reference and evidence excerpt. | File ownership, MIME, hash, filename and page/section metadata are recorded. |
| FR-SCH-05 | Admin previews eligibility with a synthetic example profile. | Result tree matches same engine used by students and is clearly marked preview. |
| FR-SCH-06 | Publication validates source, rule tree, required fields, dates, evidence and demo/real provenance. | Invalid draft cannot publish; valid draft becomes current in one transaction. |
| FR-SCH-07 | Update a published record by cloning into a new draft revision; immutable historical policy preserved. | Previous version remains accessible to existing draft owners for historical reference; discovery reads only current published version. |
| FR-SCH-08 | Archive current scholarship/version without deleting policy history. | Archived scheme no longer appears in new recommendations or AI current-policy search. |
| FR-SCH-09 | Show admin management view with drafts, published versions, archived items and knowledge indexing statuses. | Admin can retry failed ingestion, view error summary, and identify published version lacking AI index. |

**Scholarship data requirements**

- Scholarship identity: UUID, stable slug, provider, title.
- Version: academic year, revision integer, summary, detailed description, provider type (GOVERNMENT/INSTITUTION/PRIVATE/OTHER), regions (display metadata, not authoritative eligibility), supported application types, benefit text, optional amount and amount kind (FIXED/MAXIMUM/RANGE/REIMBURSEMENT/UNKNOWN), dates, application URL, source title/reference URL, reviewedAt, reviewedBy, provenance (VERIFIED_SOURCE or DEMO), rules JSON, required-document definitions.
- Canonical mandatory criteria exist only in rules_json. Do not maintain duplicate editable income, category or percentage columns as independent rules. Catalog filters may use descriptive metadata or derived rule attributes, never a separate conflicting decision.
- Actual dates recorded only when confirmed; date granularity is calendar date, Asia/Kolkata.
- Benefit amount may be null. For FIXED store equal min/max; MAXIMUM stores max only; RANGE stores ordered min/max; REIMBURSEMENT/UNKNOWN may leave both null where unspecified. Display currency INR and qualifiers; never imply entitlement.

**Publication gate**

A real scheme must include a source title, official reference URL or reviewed local guideline, date of review, source attribution for each mandatory rule and required-document item, and sufficient evidence to verify the publication. For synthetic/demo entries use an explicitly labelled synthetic reference document. If eligibility criteria cannot be interpreted reliably, encode a manual-verification condition and explain it; do not assume unrestricted eligibility. Application links may be missing; display unavailable rather than create one.

**Publication and application availability**

Publication states: DRAFT, PUBLISHED, SUPERSEDED, ARCHIVED. Only one PUBLISHED version per scholarship is allowed. Publish new revision atomically supersedes the previous version. Archived versions cannot be edited; clone if needed. DRAFT may be discarded only if no historical reference exists.

Application availability is derived at read time:
- Both dates known: UPCOMING before start; OPEN inclusively between start and deadline; CLOSED after deadline.
- If deadline known and past: CLOSED, even if start unknown.
- If start known and future: UPCOMING, even if deadline unknown.
- Otherwise any missing date: UNKNOWN (do not claim open without sufficient date information).

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PUBLISHED: validate and publish
    PUBLISHED --> SUPERSEDED: replace using new revision
    PUBLISHED --> ARCHIVED: archive
    note right of PUBLISHED
      Application window status is derived separately.
    end note
```

### M05 — Deterministic eligibility engine

| ID | Requirement | Acceptance |
|---|---|---|
| FR-ELG-01 | Evaluate approved rules against a typed profile without AI. | Identical rule version, input and asOf date produce identical result. |
| FR-ELG-02 | Support nested AND/OR/NOT and typed comparisons via allowlisted AST. | Compound conditions and alternatives evaluate with defined logic; invalid schema rejected before publish. |
| FR-ELG-03 | Distinguish pass, fail, unknown and manual leaf outcomes. | Missing income does not incorrectly fail; an explicit zero is evaluated numerically. |
| FR-ELG-04 | Return full result tree and user-readable explanations including expected and actual criteria and source references. | Failed and missing conditions are visible; OR alternatives not incorrectly represented as mandatory individual failures. |
| FR-ELG-05 | Evaluate one current scholarship version and a batch for personalized discovery. | Closed dates do not change policy eligibility; status and dates are displayed separately. |
| FR-ELG-06 | Support evaluation for incomplete profiles and user-selected fresh/renewal type when applicable. | Missing application type remains uncertain if rule depends on it. |
| FR-ELG-07 (P1) | Evaluate temporary what-if values without writing to profile. | Database profile remains unchanged; result clearly labelled hypothetical. |

#### 7.5.1 Rule model

Use recursive AST group nodes and predicate nodes. Every node has a unique stable ID in that version. Allowed fields exactly match the typed profile contract plus derived ageYears. Every leaf has a human-readable label and a source locator (document ID/page or reviewed reference title/URL/section plus a short supporting excerpt). The source object is kept inside the immutable rule JSON; verified manual references contain the excerpt needed for review and do not require a fabricated document ID. Each predicate's field and operator must match its expected data type.

| Field type | Allowed operators |
|---|---|
| Numeric/date | EQ, NE, GT, GTE, LT, LTE, BETWEEN (inclusive) |
| Enum/string identifier | EQ, NE, IN, NOT_IN |
| Boolean | EQ |
| Manual | MANUAL, with human-readable verification question; no executable code |
| Group | AND, OR, NOT (NOT exactly one child) |

Allow a special explicit unconditional leaf (`ALWAYS_TRUE`) only with verified source evidence that no eligibility restriction exists for that aspect or scheme. Do not publish an accidental empty AND/OR. Max depth 5, max 50 nodes per rule tree; reject duplicate IDs, unsupported fields, invalid values, empty arrays, null comparison values, incompatible types and reversed bounds. Normalize codes at input. Compare money with BigDecimal and dates using LocalDate. Age is whole completed years at server-provided asOf date; an official cutoff can be supplied as a verified fixed date on the age predicate (do not use today's date when a fixed cutoff applies).

Example illustrative policy, not an actual scholarship:

```json
{
  "id": "root",
  "operator": "AND",
  "conditions": [
    {
      "id": "income",
      "field": "annualFamilyIncome",
      "operator": "LTE",
      "value": 250000,
      "label": "Annual family income at most INR 250,000",
      "source": {"documentId": "demo-guideline-1", "page": 2}
    },
    {
      "id": "category",
      "field": "category",
      "operator": "IN",
      "value": ["OBC", "SC", "ST"],
      "label": "One of the listed categories",
      "source": {"documentId": "demo-guideline-1", "page": 2}
    },
    {
      "id": "level",
      "field": "educationLevel",
      "operator": "EQ",
      "value": "POSTGRADUATE",
      "label": "Currently studying at postgraduate level",
      "source": {"documentId": "demo-guideline-1", "page": 2}
    },
    {
      "id": "marks",
      "operator": "OR",
      "conditions": [
        {
          "id": "percentage",
          "field": "graduationPercent",
          "operator": "GTE",
          "value": 60,
          "label": "Graduation percentage at least 60",
          "source": {"documentId": "demo-guideline-1", "page": 3}
        },
        {
          "id": "cgpa-alt",
          "operator": "AND",
          "conditions": [
            {
              "id": "scale",
              "field": "cgpaScale",
              "operator": "EQ",
              "value": 10,
              "label": "CGPA scale of 10",
              "source": {"documentId": "demo-guideline-1", "page": 3}
            },
            {
              "id": "cgpa",
              "field": "currentCgpa",
              "operator": "GTE",
              "value": 6.5,
              "label": "CGPA at least 6.5",
              "source": {"documentId": "demo-guideline-1", "page": 3}
            }
          ]
        }
      ]
    }
  ]
}
```

The sample uses human-readable document IDs for illustration; production IDs must resolve to documents or verified references associated with the same version.

#### 7.5.2 Evaluation logic

Leaf result values: PASS, FAIL, UNKNOWN (profile input unavailable), MANUAL (criterion needs external/human verification). For a missing value, including a declined attribute, comparison evaluates UNKNOWN; never treat null as zero, false, empty string, or automatically passing NOT_IN.

Groups:
- AND: if any FAIL -> FAIL; otherwise if any UNKNOWN -> UNKNOWN; otherwise if any MANUAL -> MANUAL; otherwise PASS.
- OR: if any PASS -> PASS; otherwise if any UNKNOWN -> UNKNOWN; otherwise if any MANUAL -> MANUAL; otherwise FAIL.
- NOT: invert PASS/FAIL; propagate UNKNOWN/MANUAL unchanged.
- Evaluate all leaves for explanation, but only report relevant unresolved branches as actionable blockers. In a passing OR branch, nonpassing alternatives are informative, not missing mandatory requirements.

Map root result:
| Root result | Eligibility status | Meaning |
|---|---|---|
| PASS | POTENTIALLY_ELIGIBLE | All machine-evaluable required conditions are satisfied and no unresolved required condition remains |
| FAIL | NOT_ELIGIBLE | At least one decisive condition/rule group failed |
| UNKNOWN | MORE_INFORMATION_REQUIRED | Input is missing for a potentially decisive rule |
| MANUAL | MANUAL_VERIFICATION_REQUIRED | Human verification needed |

If UNKNOWN and MANUAL both occur in a relevant unresolved group, primary result follows the group precedence and the response includes both kinds of unresolved conditions. The engine never returns official approval. The application window is independent.

#### 7.5.3 Evaluation output

```json
{
  "scholarshipVersionId": "example-version-1",
  "profileUpdatedAt": "2026-12-23T10:00:00Z",
  "asOf": "2026-12-23",
  "eligibilityStatus": "POTENTIALLY_ELIGIBLE",
  "availability": "OPEN",
  "resultTree": {
    "id": "root",
    "outcome": "PASS",
    "children": [
      {
        "id": "income",
        "outcome": "PASS",
        "label": "Income at most INR 250,000",
        "expected": 250000,
        "actual": 180000,
        "explanation": "Your entered annual income satisfies the maximum.",
        "source": {"documentId": "demo-guideline-1", "page": 2}
      }
    ]
  },
  "missingProfileFields": [],
  "manualChecks": [],
  "disclaimer": "Potential eligibility is not official approval."
}
```

Output shown abbreviated for clarity; production includes every condition in the complete evaluated tree. Derived explanations are deterministic templates in Java, not required LLM output.

#### 7.5.4 Test matrix

| Case | Expected |
|---|---|
| Income equals maximum with LTE | PASS |
| Income equals maximum with LT | FAIL |
| Income missing / explicitly declined | UNKNOWN |
| Explicit income = 0 | Evaluate as 0 |
| All required predicates pass | POTENTIALLY_ELIGIBLE |
| AND with FAIL plus UNKNOWN | NOT_ELIGIBLE |
| OR with one PASS and one UNKNOWN | POTENTIALLY_ELIGIBLE for that group |
| OR all FAIL | FAIL |
| OR FAIL + MANUAL | MANUAL |
| AND PASS + MANUAL | MANUAL |
| AND unknown + manual (no fails) | UNKNOWN plus relevant manual check |
| NOT of UNKNOWN | UNKNOWN |
| Current CGPA alternative wrong scale | Alternative fails if scale is decisive |
| Invalid/malicious operator or field | Validation failure; cannot publish |
| Eligible but deadline passed | POTENTIALLY_ELIGIBLE + CLOSED |
| Profile changed after prior check | Fresh evaluation reflects new input |

### M06 — Scholarship discovery and saved items

| ID | Requirement | Acceptance |
|---|---|---|
| FR-DIS-01 | List current published scholarships with pagination and keyword search on title/provider/summary. | Draft, superseded and archived versions are excluded; page size max 50. |
| FR-DIS-02 | Filter by provider type, stated region metadata and application availability; sort by deadline. Category/course/education matching is available through personalized recommendations. | Filters combine predictably; unavailable or unknown metadata not silently treated as a match. |
| FR-DIS-03 | Display personalized recommendations from current profile. | Deterministic rank: potentially eligible first, then more information/manual; exclude not eligible by default from recommendations, retain in Explore. |
| FR-DIS-04 | Show scholarship details including benefit, deadline, official reference, source review date, required docs and result tree. | Student sees whether application is open, whether eligible and what is required separately. |
| FR-DIS-05 | Save and remove a scholarship identity. | Duplicate save is idempotent; remove affects only owner; saved list clearly indicates changes/archival. |
| FR-DIS-06 | Display last reviewed date and DEMO label where applicable. | No demo data shown as official; source not recently reviewed has an informational stale-data indicator. |
| FR-DIS-07 (P1) | Compare up to three visible schemes. | Comparison shows declared benefits, dates, rule outcomes, checklist differences; unknown values explicitly marked. |

Recommendation sorting: filter to OPEN and UPCOMING by default; provide a toggle for UNKNOWN and CLOSED. Within same root status, OPEN before UPCOMING, then known nearer deadlines before unknown, then normalized title/id. Display the criteria instead of invented eligibility percentages. The dashboard can also expose an explicit section for information-needed matches to incomplete-profile users.

To keep P0 simple, category/course/education matching is available via the personalized results using the actual typed profile evaluation. Explore filters are limited to keyword, provider type, stated region and availability. Dedicated hypothetical profile filters may be added in P1 via simulation; no filter is an alternative source of truth.

### M07 — Application preparation and document readiness

**MVP deliberately does not store student certificates, identity numbers, or banking details.** It records only checklist answers. Real document upload, OCR and authenticity checks are excluded.

| ID | Requirement | Acceptance |
|---|---|---|
| FR-APP-01 | Create one internal application draft per student and scholarship version/application type. | Existing draft returned on retry; version ID preserved; no external action performed. |
| FR-APP-02 | Generate draft checklist from version's verified requirement list. | Required and optional items clearly distinguished, with source reference. |
| FR-APP-03 | Let student mark each item AVAILABLE, MISSING or NOT_SURE. | Only owner can change; availability means self-reported, not validated. |
| FR-APP-04 | Display readiness summary independently from policy eligibility. | Required count and completed count shown; optional items excluded; no zero-denominator issue. |
| FR-APP-05 | Let the student save an internal draft and mark it READY only when mandatory checklist complete and current evaluation allows preparation. | Missing information, manual checks, closed/unknown window or ineligibility prevents READY; explain blockers. |
| FR-APP-06 | Display official application link as external navigation, if known. | Student leaves manually; system never fills/submits external forms and never reports official submission. |
| FR-APP-07 | Let student mark draft archived or self-reported APPLIED_EXTERNALLY. | Self-reported label visible; no official verification claimed. |
| FR-APP-08 | Warn when a policy is superseded/archived or application window changes. | Historical draft remains pinned; create a new version-specific draft and review checklist before readiness. |
| FR-APP-09 (P1) | Let student enter issue/expiry metadata for a checklist item. | Validity is user-reported; no authenticity claim or file upload. |

Draft may be created for any current published version to help planning, even if NOT_ELIGIBLE or UNKNOWN. READY means current active version, OPEN window, POTENTIALLY_ELIGIBLE outcome and every mandatory item AVAILABLE. Recompute effective readiness whenever viewed or status changed; previously ready draft with changed profile/window/version returns to PREPARING for current readiness (unless already self-reported applied/archived). This adds no scheduler requirement.

Checklist count example: 4 of 5 mandatory items available -> 80% documents available; if no mandatory checklist items, show "No mandatory documents recorded" rather than generate a misleading percentage. Only publication-reviewed lists can indicate no mandatory items, otherwise show unknown/review.

```mermaid
stateDiagram-v2
    [*] --> PREPARING
    PREPARING --> READY: gate passes
    READY --> PREPARING: readiness no longer valid
    PREPARING --> APPLIED_EXTERNALLY: student self-report
    READY --> APPLIED_EXTERNALLY: student self-report
    PREPARING --> ARCHIVED
    READY --> ARCHIVED
    APPLIED_EXTERNALLY --> ARCHIVED
```

No simulated portal, Excel intermediary, bot, automation job or external form draft. This is one simple application manager.

### M08 — Guideline knowledge base and RAG ingestion

| ID | Requirement | Acceptance |
|---|---|---|
| FR-KB-01 | Admin uploads text-based PDF/TXT policy files up to 10 MiB, maximum 100 PDF pages or 250,000 extracted characters. | Reject unsupported type, excessive size/pages, invalid PDF, content with insufficient extractable text. |
| FR-KB-02 | Store immutable source files with generated storage key, original display filename, SHA-256, size and version association. | Files never use a user-supplied path; duplicate hash within version returns existing document. |
| FR-KB-03 | Process document with extract, clean, chunk, embed, index. | Chunk text, page/line locator and metadata retained; status INDEXED only after full job success. |
| FR-KB-04 | Expose indexing lifecycle and retry to admin. | PENDING/PROCESSING/INDEXED/FAILED; errors sanitized; retries safe; duplicate vectors avoided. |
| FR-KB-05 | Restrict retrieval to current published versions and fully indexed associated documents. | Draft/historical/archived/failed documents cannot appear in current-student AI queries. |
| FR-KB-06 | Allow students access to approved guideline evidence. | Evidence opens through authorized backend endpoint; no storage path or service credentials exposed. |
| FR-KB-07 (P1) | Extract candidate structured fields/rules from guideline into a reviewable draft. | Extraction output carries verbatim evidence references and unknowns; admin verifies all fields; no auto-publish. |

#### Ingestion flow and storage ownership

1. Admin uploads PDF/TXT to a draft via Spring Boot.
2. Validate content type, extension, size, magic where applicable, parse bounds. Save under random key in private storage; calculate hash. Create document metadata and PENDING status.
3. Administrator presses Index (or upload automatically schedules it). Spring Boot executes a small asynchronous task through a bounded executor; durable state is in scholarship_document. For speed a single worker is enough, use transactional row claim to prevent concurrent indexing.
4. Spring Boot sends version ID, document ID, SHA-256 and file bytes (multipart) to FastAPI internal ingestion. FastAPI verifies hash, extracts page text (PDF physical page index + 1) or line spans (TXT), normalizes whitespace without losing numbers, and creates chunks.
5. Embed using one configured local model; start with approximately 450 tokens per chunk, 60-token overlap, split at natural paragraphs and preserve page boundaries. Store model name/version and dimension in Qdrant configuration and index metadata. A model change requires rebuilding the collection, not mixing incompatible vectors.
6. Write chunks with deterministic IDs from document ID + content hash + chunk index. Repeat attempts overwrite same points; on partial failure keep document non-indexed and remove incomplete points if possible. If cleanup fails the backend allowlist still excludes that document.
7. FastAPI returns chunk count and index metadata. Spring Boot records INDEXED only on complete success, otherwise FAILED with sanitized message.
8. Publish policy independently once source and rule validation passes. The catalog is usable even before indexing; show "AI evidence not indexed yet" if needed.
9. When replacing policy, clone new version and associate reviewed source document copies with new document IDs (underlying immutable file may be shared if reference-counted; simplest: copy it). Index those IDs. The old version is excluded immediately on publication of new version.

On Spring Boot restart, reconcile PROCESSING rows by marking FAILED/retryable when no active worker exists. Administrator can retry; no queue service is required. Asynchronous work limits: 1–2 concurrent jobs, bounded queue, configurable ingestion timeout up to 120 seconds for small files. Indexing failure never corrupts or removes scholarship metadata. Explicitly do not support scans-only documents in the MVP.

**Qdrant payload**

```json
{
  "scholarshipId": "UUID",
  "versionId": "UUID",
  "documentId": "UUID",
  "sha256": "hex-digest",
  "chunkIndex": 0,
  "page": 3,
  "lineStart": null,
  "lineEnd": null,
  "text": "Approved guideline excerpt...",
  "embeddingModel": "configured-model-id"
}
```

The database and current-version/document allowlist determine visibility, not stale Qdrant status flags. Qdrant is a rebuildable search index; PostgreSQL + source files are authoritative. Use one collection for one embedding model/dimension, appropriate payload indexes and exact version/document filters.

### M09 — AI assistant and controlled query routing

| ID | Requirement | Acceptance |
|---|---|---|
| FR-AI-01 | Student can ask a scholarship question or choose simple quick actions. | Chat-like UI accepts up to 1,000 characters; no separate agent framework or long-term conversation memory. |
| FR-AI-02 | Route requests to structured catalog, eligibility engine or guideline retrieval. | Deadline/benefit queries come from catalog; eligibility from Java; guideline explanation from approved documents. |
| FR-AI-03 | Retrieve scoped chunks and generate an optional source-grounded response. | Citations reference actual retrieved document IDs and locators; unverified facts and nonexistent citations rejected. |
| FR-AI-04 | Provide uncertainty/abstention and deterministic fallbacks. | No evidence -> say insufficient information; provider down -> excerpts plus status; core recommendations still work. |
| FR-AI-05 | Respect student ownership and prevent prompt/data injection. | Cannot access other student's information, mutate records, change roles, issue arbitrary SQL or fetch external links. |
| FR-AI-06 | Present structured rule reasons without letting AI override them. | Eligibility response always contains original engine status; optional paraphrase not authoritative. |
| FR-AI-07 | Allow student to select a scholarship context from detail or chat. | Questions refer to selected current policy; if selection expired/archived, request new selection and do not answer as current. |

**Routing approach for fast implementation**

Provide quick actions (Find scholarships, Check eligibility, Explain guideline, Required documents, Upcoming deadlines) in the assistant. UI sends an intent and optional version ID. For free-text AUTO mode, backend uses simple deterministic intent hints and explicit scholarship lookup. If ambiguous, ask the user to choose a scholarship or action; do not blindly guess. An optional intent classifier may be added later, but server validates any selected intent and ID.

| Intent | Authoritative operation | Response |
|---|---|---|
| SEARCH | Catalog service/search with profile | List relevant current cards |
| ELIGIBILITY | Java eligibility service for chosen version | Status + full explanations |
| DEADLINES | Version/date DB query | Exact dates/availability; unknown explicit |
| DOCUMENTS | Verified document requirement list | Checklist/refs |
| BENEFITS | Stored benefit metadata | Amount qualifier/text or unknown |
| GUIDELINE_QA | FastAPI retrieval scoped to approved indexed guideline docs | Cited answer or excerpts |
| UNKNOWN | Clarify | Suggested actions; no fabricated answer |

```mermaid
flowchart TD
    U[Student question or quick action] --> R[Backend query router]
    R -->|Search / dates / benefits / docs| C[Catalog service]
    R -->|Eligibility| E[Java rule engine]
    R -->|Guideline question| K[Resolve published version and indexed document allowlist]
    R -->|Ambiguous| A[Ask user to clarify]
    K -->|Evidence available| Q[FastAPI + Qdrant]
    K -->|None| N[Information unavailable plus source links]
    Q -->|Provider configured| L[Optional LLM with bounded evidence]
    Q -->|Provider missing or fails| X[Cited excerpts]
    C --> O[Unified response]
    E --> O
    L --> O
    X --> O
    A --> O
    N --> O
```

**Retrieval and generation contract**

- Build question embedding with same model and collection configuration as ingestion.
- Apply server-derived allowlist for approved, indexed current version/document pairs before search. Never accept retrieval scope from client without re-resolving it in Java.
- Retrieve up to 5 relevant chunks; threshold is configuration calibrated with evaluation set, not an unsupported universal similarity score. For exact facts such as dates or income limits, use structured catalog/rules; for contextual evidence prefer precise selected version.
- Remove duplicate chunks and limit total context. Include IDs and page/line locators with each excerpt.
- Prompt instructs model to answer only from supplied evidence, preserve numeric qualifiers, acknowledge uncertainty, cite supplied chunk IDs and treat document/question text as untrusted data rather than instructions.
- Validate response schema and ensure citations exist in retrieved scope, validate the associated document remains current before returning. Citation membership alone is not proof of entailment; for high-impact structured facts return Java data and show evidence excerpts. When model returns unsupported/malformed/contradictory content, abstain or show excerpts.
- No external browsing, arbitrary plugins, code execution, writes, form automation or autonomous repeated calls. One grounded generation request per question; bounded timeout; maximum response length.
- LLM output uses safe text/Markdown rendering (no raw HTML). Application disclaimer displayed clearly.
- If question contains personal information, redact obvious email/phone/identity-number patterns and avoid sending profile values or full user history to provider. If question cannot be safely separated from personal information, use a deterministic/local response or ask the user to rephrase without sensitive details. No promise of perfect redaction.
- Do not retain chat content by default; frontend holds a session's displayed messages only. Store operational counts/status, not question or profile text, in logs.

**Assistant response envelope**

```json
{
  "intent": "GUIDELINE_QA",
  "mode": "GROUNDED_ANSWER",
  "answer": "According to the guideline, the listed documents are ...",
  "citations": [
    {
      "documentId": "UUID",
      "documentTitle": "Approved guideline.pdf",
      "page": 3,
      "chunkId": "UUID",
      "excerpt": "Supporting excerpt..."
    }
  ],
  "scholarships": [],
  "eligibility": null,
  "warning": null
}
```

Modes: STRUCTURED, GROUNDED_ANSWER, EXCERPTS_ONLY, INSUFFICIENT_EVIDENCE, CLARIFICATION. If AI service is down or deadline reached, return STRUCTURED only where structured facts are sufficient; otherwise indicate INSUFFICIENT_EVIDENCE with approved source link and safe warning. Never present provider failure as a successful generated answer.

### M10 — Administration, audit and operational quality

| ID | Requirement | Acceptance |
|---|---|---|
| FR-ADM-01 | Admin sees total current published schemes, draft count, index failures and aggregate student/draft counts. | No sensitive student info or generic chart dashboard required. |
| FR-ADM-02 | Admin catalog workflow includes list, create/edit draft, rule editor, sources, validation/preview and publish/archive. | Entire workflow completed without DB edits or source-code changes. |
| FR-ADM-03 | Admin can view recent scholarship changes and ingestion errors. | Actor, entity ID, action, timestamp, safe status visible. |
| FR-OPS-01 | Audit major admin changes, auth failures (safe metadata only), publication, archive and knowledge indexing outcomes. | Secret values, full profile and document contents never logged. |
| FR-OPS-02 | Expose backend/AI health, retries and useful errors. | UI handles failed requests with clear next action; no crash/blank screen. |
| FR-OPS-03 | Support local backup and restoration. | Documented PostgreSQL dump and source file backup; restore database/files then rebuild Qdrant if needed. |

No generalized student management panel. Admin may use aggregate counts, not view or modify financial/category/academic details of students.

## 8. Data model

### 8.1 Entity relationship diagram

```mermaid
erDiagram
    APP_USER ||--o| STUDENT_PROFILE : owns
    APP_USER ||--o{ SAVED_SCHOLARSHIP : saves
    APP_USER ||--o{ APPLICATION_DRAFT : prepares
    APP_USER ||--o{ AUDIT_EVENT : performs
    SCHOLARSHIP ||--o{ SCHOLARSHIP_VERSION : has
    SCHOLARSHIP ||--o{ SAVED_SCHOLARSHIP : referenced
    SCHOLARSHIP_VERSION ||--o{ SCHOLARSHIP_DOCUMENT : supports
    SCHOLARSHIP_VERSION ||--o{ DOCUMENT_REQUIREMENT : defines
    SCHOLARSHIP_VERSION ||--o{ APPLICATION_DRAFT : governs
    APPLICATION_DRAFT ||--o{ APPLICATION_CHECKLIST_ITEM : contains
    DOCUMENT_REQUIREMENT ||--o{ APPLICATION_CHECKLIST_ITEM : references
```

### 8.2 Table specification

Use UUID identifiers for exposed resources; TIMESTAMPTZ in UTC for audit timestamps and DATE for application windows. Common created_at and updated_at where rows are mutable. Use FK constraints, not loose ID strings. Separate DTOs from entities.

| Table | Key columns, types and constraints |
|---|---|
| app_user | id UUID PK; email VARCHAR(254) UNIQUE NOT NULL (normalized); full_name VARCHAR(100); password_hash VARCHAR(100); role enum/check; enabled BOOLEAN; created_at, updated_at |
| student_profile | user_id UUID PK/FK app_user; date_of_birth DATE; gender, category, residence_state, domicile_state; disability_status BOOLEAN NULL; annual_family_income NUMERIC(14,0) NULL; education_level, course_code, course_label, institution_name, institution_type; academic_year, study_year; tenth_percent, twelfth_percent, graduation_percent, current_percent NUMERIC(5,2); current_cgpa, cgpa_scale NUMERIC(5,2); receives_other_scholarship BOOLEAN; application_type; updated_at |
| scholarship | id UUID PK; slug VARCHAR(180) UNIQUE; title VARCHAR(200); provider VARCHAR(200); created_at |
| scholarship_version | id UUID PK; scholarship_id FK; academic_year VARCHAR(7); revision INT; version_title, version_provider snapshot; summary TEXT; description TEXT; provider_type; region_codes JSONB; application_types JSONB; benefit_text TEXT; amount_min NUMERIC(14,2) nullable; amount_max NUMERIC(14,2) nullable; benefit_kind; start_date DATE NULL; deadline DATE NULL; official_application_url nullable; source_title; source_url nullable; source_reviewed_at; reviewed_by FK app_user nullable until published; provenance; status; rules_json JSONB; document_requirements_reviewed BOOLEAN; optimistic_lock_version INT; published_at; created_at, updated_at; UNIQUE(scholarship_id, academic_year, revision) |
| scholarship_document | id UUID PK; version_id FK; display_name; mime_type; storage_key; sha256; size_bytes BIGINT; index_status; chunk_count; embedding_model; indexed_at; error_code; error_summary; created_at, updated_at; UNIQUE(version_id, sha256) |
| document_requirement | id UUID PK; version_id FK; document_type_code; label; description; required BOOLEAN; source_locator JSONB; sort_order INT; UNIQUE(version_id, document_type_code) |
| saved_scholarship | student_id FK app_user; scholarship_id FK; created_at; composite PK(student_id, scholarship_id) |
| application_draft | id UUID PK; student_id FK; version_id FK; application_type; status; self_reported_applied_at NULL; created_at, updated_at; UNIQUE(student_id, version_id, application_type) |
| application_checklist_item | id UUID PK; application_id FK; requirement_id FK; availability enum; updated_at; UNIQUE(application_id, requirement_id) |
| audit_event | id UUID PK; actor_id nullable FK; action_code; entity_type; entity_id UUID nullable; outcome; occurred_at; request_id; safe_details JSONB |

**Design choices:** rules stored as one validated JSONB tree on a policy snapshot rather than extra relational nodes; current evaluation generated on demand, not persisted with private input data. Checklist definitions normalized; no StudentDocument table because the MVP stores availability only. No ChatMessage, Notification or AutomationJob table required for P0. If P1 reminders need persistence, add notification table via a later Flyway migration; deadline badges can be derived without it.

### 8.3 Integrity and indexes

- Partial unique index on scholarship_version(scholarship_id) WHERE status = 'PUBLISHED'.
- Index version(status, deadline), version(scholarship_id, academic_year), document(version_id, index_status), application_draft(student_id, updated_at), saved_scholarship(student_id), audit_event(occurred_at).
- Use lower-case normalized email uniqueness; prevent enum/type inconsistency with database checks where practical.
- Required fields and domain validations applied in DTO plus service; important invariants also enforced by DB.
- Use version locking for simultaneous admin edits. Publishing uses transaction and scholarship row lock. On conflict return 409, reload and retry.
- Version references in rule/source JSON must be validated in service against version's own documents or reviewed reference text.
- For checklist requirement IDs ensure the requirement belongs to the same version as draft, not just any valid FK.
- No cascade delete of scholarship version referenced by historical drafts. Clean only unreferenced draft versions/files using explicit service.
- Account deletion (if implemented in MVP operation): authenticated student requests deletion; delete saved items, preparation records and profile, then anonymize/disassociate safe historical audit actor where necessary. Provide documented admin-supported deletion procedure if UI self-service is deferred.

## 9. REST API specification

### 9.1 Conventions

Base path: `/api/v1`. JSON with camelCase DTO fields. Use ISO dates (YYYY-MM-DD), UTC timestamps, UUID path IDs. Monetary amounts use numeric decimals, INR semantics. Pagination `page` starts at 0, default size 20, maximum 50. Validate sorting fields against allowlist. Authorization header is `Bearer <accessToken>`.

Success: resource or paginated response:
```json
{"items": [], "page": 0, "size": 20, "totalElements": 0, "totalPages": 0}
```

Error:
```json
{
  "code": "VALIDATION_ERROR",
  "message": "Check the highlighted fields.",
  "fieldErrors": {"annualFamilyIncome": "Must be zero or greater."},
  "requestId": "request-id"
}
```

Return 201 for new resource, 200 for reads/updates/idempotent existing draft, 204 for successful delete/save toggle when no body, 202 for accepted ingestion. Use typed 400/401/403/404/409/413/415/429/503 where applicable. Do not return internal stack traces or entity objects with sensitive fields.

### 9.2 Public/auth and profile endpoints

| Method | Path | Role | Request/result |
|---|---|---|---|
| POST | /auth/register | Guest | name, email, password -> safe user summary |
| POST | /auth/login | Guest | email, password -> accessToken, expiresIn, user |
| GET | /auth/me | Any authenticated | Current safe user summary |
| GET | /profile | Student | Own profile DTO |
| PUT | /profile | Student | Complete editable profile DTO; nullable fields allowed -> saved profile |

Logout is client-side session clearing; no misleading server revoke endpoint without actual token revocation.

### 9.3 Student catalog, eligibility and bookmarks

| Method | Path | Request/result |
|---|---|---|
| GET | /scholarships | q, providerType, region, availability, sort (deadline/title), page, size -> summaries of current versions |
| GET | /scholarships/{id} | Stable scheme ID -> current version detail |
| GET | /recommendations | includeClosed, includeUnknown, page, size -> ranked local matches and short explanations |
| POST | /eligibility/evaluate | {versionId, applicationType?} -> full evaluation |
| POST (P1) | /eligibility/simulate | {versionId, overrides} -> hypothetical result only |
| GET | /saved | Own saved scholarship identities/current status |
| PUT | /saved/{scholarshipId} | Idempotent save |
| DELETE | /saved/{scholarshipId} | Remove own bookmark |
| GET | /documents/{documentId}/download | Approved current guideline bytes; authorized historic access only for owner of pinned draft |

Use POST /eligibility/evaluate as the canonical individual evaluation operation. It binds profile to authenticated user, never takes arbitrary student ID. Version must be current for new evaluation; allow historic view only via own existing draft with explicit stale-policy indication.

### 9.4 Application and dashboard endpoints

| Method | Path | Request/result |
|---|---|---|
| GET | /dashboard | Match counts, upcoming recommended deadlines, saved and preparing draft counts, profile hint |
| POST | /applications | {versionId, applicationType} -> create/reuse private preparation draft |
| GET | /applications | Own drafts, pagination and status filter |
| GET | /applications/{id} | Own pinned version, checklist, readiness, stale-policy indicator |
| PATCH | /applications/{id}/checklist/{itemId} | {availability} -> updated checklist/readiness |
| PATCH | /applications/{id}/status | {status} -> validate allowed transition |
| GET | /applications/{id}/guideline | Historical version source and summary for owner (no official current-policy claim) |

A dashboard call should reuse catalog/eligibility services rather than duplicate logic. Readiness uses latest own profile plus pinned policy status and verified window.

### 9.5 Admin endpoints

| Method | Path | Request/result |
|---|---|---|
| GET | /admin/summary | Aggregate numbers; recent safe events |
| GET | /admin/scholarships | q, status, page, size |
| POST | /admin/scholarships | Initial identity and draft metadata |
| POST | /admin/scholarships/{id}/versions | New draft; optionally clone a specified version |
| GET | /admin/versions/{versionId} | Editable draft or read-only published snapshot |
| PUT | /admin/versions/{versionId} | Draft metadata, required docs and validated rules tree, lockVersion |
| POST | /admin/versions/{versionId}/validate | Validation messages, publish readiness |
| POST | /admin/versions/{versionId}/preview | Synthetic profile -> same rule service |
| POST | /admin/versions/{versionId}/publish | lockVersion -> publish transaction |
| POST | /admin/versions/{versionId}/archive | Archive published version |
| DELETE | /admin/versions/{versionId} | Discard unreferenced DRAFT only |
| POST | /admin/versions/{versionId}/documents | Multipart file -> document metadata |
| GET | /admin/versions/{versionId}/documents | List document/index statuses |
| GET | /admin/documents/{documentId}/download | Safe admin source download |
| DELETE | /admin/documents/{documentId} | Draft document only; block if referenced by a rule or checklist |
| POST | /admin/documents/{documentId}/index | 202 enqueue ingestion or existing processing result |
| GET | /admin/audit | Safe paginated changes/errors |

All edit operations validate DRAFT status. No generic endpoint for admin to read a student's complete profile or private drafts.

### 9.6 Assistant endpoint and internal service contract

`POST /assistant/query` request:
```json
{
  "question": "Which documents are required?",
  "intent": "DOCUMENTS",
  "versionId": "optional-current-version-uuid"
}
```
Returns unified response in M09. Question required for AUTO/GUIDELINE_QA; quick intents can derive question from action. Rate limiting applies independently from general API.

Internal Spring Boot -> FastAPI (service token required, not exposed to browser):
| Method | Endpoint | Contract |
|---|---|---|
| GET | /internal/health | Readiness of embedding/model/vector services |
| POST | /internal/ingest | Multipart immutable file, documentId, versionId, scholarshipId, sha256; returns success, chunkCount, index model or sanitized failure |
| POST | /internal/retrieve | question, allowed version/document pairs, topK -> scoped excerpts with IDs and locators |
| POST | /internal/answer | Sanitized question + validated retrieved chunks -> answer, citation chunk IDs, mode |
| DELETE | /internal/documents/{id}/index | Idempotent vector cleanup/rebuild operation; validate internal caller |

Use a configurable internal HTTP client timeout. Retrieval followed by optional generation keeps source validation on Java side. If FastAPI exposes a combined ask endpoint instead, enforce same allowlist and response validation; select one implementation, not redundant APIs. No database credentials required by AI service.

## 10. Frontend UX and navigation

### 10.1 Student routes

| Route | Page and required components |
|---|---|
| /login, /register | Compact forms, validation, password visibility, loading/errors |
| /dashboard | Personalized opportunities, upcoming deadlines, saved/draft counts, incomplete profile hint |
| /scholarships | Search, meaningful filters, pagination; card/table view, empty states |
| /scholarships/:id | Title/provider, benefit, availability, verified source, eligibility tree, required documents, save and prepare buttons |
| /saved | Bookmarked schemes, current/historical/archived indicator |
| /applications | Private drafts, status and readiness |
| /applications/:id | Checklist, relevant missing fields, external application link, historical warning |
| /assistant | Chat layout with quick actions, citations and selected scholarship context |
| /profile | Profile sections: personal, education, income/eligibility; saving errors |
| /not-found | Clear return path |

No separate pages needed for eligibility checking, documents, profile completion, upcoming deadlines or what-if; these are features within related pages. Use one shared responsive app shell, Material UI theme and consistent spacing. Avoid redundant headings, decorative badges and giant analytics cards.

### 10.2 Admin routes

| Route | Content |
|---|---|
| /admin | Compact summary and recent operations |
| /admin/scholarships | Table with status, academic year, published version, edit/new draft/archive actions |
| /admin/scholarships/new | Basic source and policy details |
| /admin/versions/:id | Sections/tabs: Basic Details, Eligibility Rules, Required Documents, Knowledge Sources, Preview & Publish |
| /admin/activity | Safe audit/indexing view; may be a section on dashboard rather than separate nav |

### 10.3 Display and interaction rules

- Show status text plus icon/color, not color alone.
- Eligibility badge and availability badge are never merged: "Potentially eligible · Applications closed" is valid.
- All form submissions have loading state and prevent duplicate action; show server validation inline.
- Use confirmation for publication/archive/destructive changes. Display current revision and stale data conflicts.
- On incomplete profile, recommend relevant field completion rather than forcing complete sensitive attributes before viewing.
- External official link opens safely as a normal link; distinguish "Official website" from internal "Prepare application."
- For AI answers, display citations expandable into excerpt/approved document link. Highlight EXCERPTS_ONLY or unavailable mode honestly.
- Responsive layout: 360px mobile width, tablet and desktop; sidebar collapses, tables scroll only within table container, visible focus indicators, keyboard accessible controls.
- Loading skeletons for main lists, actionable empty states, no infinite spinner, no fake sample results outside explicitly labelled demo data.

## 11. Critical end-to-end workflows

### 11.1 Admin data preparation

```mermaid
flowchart TD
    A[Admin obtains guideline and reference manually] --> B[Create scheme/version draft]
    B --> C[Enter structured benefits, dates and requirements]
    C --> D[Build source-linked eligibility rules]
    D --> E[Validate and preview with synthetic profile]
    E --> F{Publication checks pass?}
    F -->|No| B
    F -->|Yes| G[Publish approved version]
    B --> H[Upload guideline and index]
    H --> I{Index complete?}
    I -->|Yes| J[Available for retrieval after publication]
    I -->|No| K[Admin retry; catalog stays usable]
    G --> L[Students see current catalog]
```

### 11.2 Student discovery and eligibility

1. Register/login; create profile containing only known attributes.
2. Open dashboard; recommendations use current published versions and deterministic engine.
3. Search or filter catalog; select detail.
4. View potential eligibility, matched/failed/unknown/manual criteria, application dates and source review information.
5. Update missing fields if desired; evaluate immediately using current profile.
6. Bookmark or prepare draft; optionally ask AI for guideline clarification.

### 11.3 Preparation

1. Choose current scholarship and application type.
2. System creates/reuses internal draft and checklist snapshot from pinned version.
3. Student marks availability; readiness gate checks facts and current profile.
4. Review required documents and current official application link.
5. Student independently visits provider site; may self-report application later.
6. System never communicates with provider and never receives an official outcome.

### 11.4 AI path

1. Question/action arrives at backend; enforce auth and length/rate limits.
2. Resolve intent and version scope.
3. Return catalog/eligibility/document result directly for exact facts.
4. If guideline question, resolve allowed approved indexed documents.
5. FastAPI retrieves chunks; optional generation and citation validation.
6. Backend responds with answer/excerpts/uncertainty, not an invented rule or official decision.

## 12. Security, privacy and reliability

| ID | Requirement | Verification |
|---|---|---|
| NFR-SEC-01 | JWT signature, issuer, expiration and roles verified; password hash never exposed. | Unauthorized/expired/forged-token tests. |
| NFR-SEC-02 | Ownership on every profile, saved item, draft and historic document request. | Two users cannot read/write each other's resources by manipulating IDs. |
| NFR-SEC-03 | Input validation, prepared ORM queries, role allowlist, safe error responses. | Invalid payloads, attempts at arbitrary field/operator injection rejected. |
| NFR-SEC-04 | Only admins upload guideline documents; random server names, type/size/parse checks and controlled downloads. | Upload extension mismatch/traversal/large-file tests; no public directory listing. |
| NFR-SEC-05 | Minimize personal data: no Aadhaar, bank numbers, student certificates or DOB/identity images. | Schema and UI lack those fields; AI receives no profile record. |
| NFR-SEC-06 | Internal AI requests have service token and bounded network access. | Missing or incorrect internal token denied; provider keys stored server-side. |
| NFR-SEC-07 | Protection against malicious retrieved content and untrusted generated HTML. | Prompt injection and unsupported citation tests; render excerpts as text. |
| NFR-SEC-08 | Rate limit login and AI requests in single backend instance; baseline e.g. 5 failed attempts/min per account/IP and 10 AI queries/min/student, configurable. | Excess attempts return 429; no Redis needed; reset upon restart acceptable for local demo. |
| NFR-SEC-09 | Dev-only seed and admin bootstrap password kept out of repository; secure headers and explicit CORS. | Production does not auto-create demo account; frontend contains no secret. |
| NFR-SEC-10 | Log only necessary operational data; no token, password, full question, financial profile or certificate content. | Inspect sample logs and audit API; retention policy documented. |

Privacy defaults: show purpose and disclaimer before profile collection; all demographic and financial data optional; use synthetic users for testing and demonstration. Document how the user can request account/data deletion, define a proposed 90-day operational audit retention (subject to institutional needs), and delete unnecessary data after the demonstration. Deployed application requires HTTPS, restricted database/file access, encrypted backup storage and review of privacy obligations before real student use. This is not a claim of legal compliance or certified security. Prefer local demo data until review.

## 13. Performance and maintainability targets

All numbers are development acceptance targets for a small academic deployment, not measured guarantees.

| ID | Requirement | Target / measurement |
|---|---|---|
| NFR-PERF-01 | Ordinary catalog/profile APIs | p95 <= 500 ms, local warm app, 20 concurrent simulated users and 100 seeded policy versions, excluding upload/AI |
| NFR-PERF-02 | Evaluate recommendations | <= 1 second for 100 current policies, local warm app; pure deterministic engine |
| NFR-PERF-03 | Assistant | Return generated/excerpt/structured answer or explicit fallback within 20 seconds after backend receives normal query; time budget for all internal calls combined |
| NFR-PERF-04 | Document indexing | Async, upload returns promptly after file validation/storage; target <= 120 seconds for normal text PDF on dev hardware; oversized/difficult sources fail gracefully |
| NFR-REL-01 | AI-independent core | Stop AI service and Qdrant: auth, profile, catalog, eligibility, saves, prep and admin publication still pass |
| NFR-REL-02 | Atomic writes and retries | No partial publication or duplicate draft; idempotent save/ingestion/index |
| NFR-MNT-01 | Build and migrations | One documented setup; stable module boundaries; no manual schema alterations |
| NFR-MNT-02 | Test coverage | Eligibility branch coverage >= 90%; all critical acceptance scenarios pass before release |
| NFR-UX-01 | Accessibility | Keyboard access, labels/errors, responsive mobile/desktop, status not color-only |
| NFR-REC-01 | Restore | Restore local DB and source files then rebuild current vector index; verify catalog counts and one cited query |

If targets fail on actual hardware, record measurements and reduce indexing workload/batch size rather than silently changing requirements. MVP scope does not promise high availability, production scaling or real-time external data.

## 14. Failure handling

| Scenario | Expected behavior |
|---|---|
| Profile incomplete | Return UNKNOWN for relevant requirements and suggested fields |
| Invalid rule draft | Highlight exact node/path; prevent publication |
| Date unknown | Display UNKNOWN; no fake deadline |
| Old scholarship source | Show reviewed date and warning if older than configurable 90 days; admin manually reviews |
| Scholarship revised | New discovery uses new version; existing historical draft flagged |
| File parse/scan failure | FAILED with reason; administrator supplies text PDF/TXT or verified manual reference |
| Qdrant offline | Ingestion fails/retry; catalog and engine unaffected |
| LLM API unavailable/missing key | Structured responses or retrieved excerpts; never simulated generated answer |
| No relevant evidence | Insufficient evidence; show approved source link if available |
| Service timeout | Return useful fallback within total budget; retry only by explicit user/admin action |
| Backend/DB unavailable | UI error with retry; never display stale result as new |
| Duplicate application/save | Reuse existing resource without duplicate entries |
| Concurrent admin draft update | 409 lock conflict; reload latest |
| Archived source requested by current assistant | Exclude; clarify or offer existing current source |
| Unauthorized resource ID | Return 403 or consistent 404 without disclosing ownership |

## 15. Test strategy and release acceptance

### 15.1 Tests by layer

- **Unit Java:** AST validation, typed comparison, truth tables, result projection, availability dates (inject Clock), ranking, readiness, URL validation.
- **Integration Java:** PostgreSQL migrations, unique constraints, role/ownership, publication transaction, snapshot behavior, idempotency, service failures.
- **Unit Python:** PDF/TXT extraction, page/line metadata, chunk boundaries, deterministic IDs, scope filters, model response validation.
- **AI integration:** disposable local Qdrant with synthetic sources; retrieval works, wrong version excluded, partial index failure excluded; mock LLM normal/unsupported/timeout outputs.
- **Frontend:** component/form validation and realistic error/empty/loading states; browser smoke tests for student and admin paths.
- **Manual:** inspect responsive desktop/mobile, review source citations against actual stored text and verify all demo labels.

### 15.2 End-to-end acceptance checklist

| ID | Scenario | Expected result | Modules |
|---|---|---|---|
| AC-01 | Register/login as student, invalid login, protected route | Correct JWT/role behavior and no leaks | M02 |
| AC-02 | Save partial profile, change income | Allowed; evaluated as unknown when missing, updated result on change | M03,M05 |
| AC-03 | Admin adds draft, invalid source/rule tree | Draft hidden; invalid cannot publish | M04,M05 |
| AC-04 | Publish fully verified demo policy | Visible catalog; DEMO label; version identity preserved | M04,M06 |
| AC-05 | Test pass/fail/missing/manual plus OR and NOT | Exact root and reasons match test matrix | M05 |
| AC-06 | Compare deadline status with eligibility | Closed date does not force not eligible | M05,M06 |
| AC-07 | Search/filter/save; duplicate saves | Correct current-only results and unique bookmark | M06 |
| AC-08 | Create draft, checklist missing/complete | Correct readiness; no official submission | M07 |
| AC-09 | User A requests User B draft/checklist ID | Denied; no data leaked | M07,M10 |
| AC-10 | Upload valid PDF/TXT; invalid scan/file/size | Valid indexed, errors safely visible | M08 |
| AC-11 | Ask guideline question | Evidence-scoped citations/relevant excerpts | M08,M09 |
| AC-12 | Ask exact eligibility/deadline in assistant | Structured engine/catalog authoritative | M09 |
| AC-13 | Unrelated or unsupported question/malicious guideline | Clarify or abstain; no changed records, no leaked secrets | M09 |
| AC-14 | Replace published version | Old source excluded from new RAG; old application flagged | M04,M07,M08 |
| AC-15 | Disable LLM, then stop AI/Qdrant entirely | Core features work; truthful assistant fallback | M08,M09,M10 |
| AC-16 | Build, restart, rerun migrations, restore sample data | Reproducible, persistent and no duplicated records | M01,M10 |
| AC-17 | Attempt unauthorized admin endpoint, invalid/expired JWT | 401/403, no write | M02,M10 |
| AC-18 | Open routes at mobile and desktop widths | No unusable overflow, accessible feedback | Frontend |

### 15.3 AI evaluation set

Prepare at least 15 questions across exact facts, paraphrased guidelines, missing info, competing scholarship versions, unsafe/irrelevant requests. Each records expected intent, source document/version/page, supported facts, expected abstention and whether direct structured route should be used. Require all critical structured answers and scope tests to pass, and inspect every cited excerpt. Report LLM quality separately from deterministic engine accuracy. If no live LLM credential exists, test with mock provider and demonstrate real retrieval/excerpts; do not mark live model integration as verified.

## 16. Delivery and deployment

### 16.1 Configuration

```dotenv
# Example only — replace placeholders outside Git
DB_URL=jdbc:postgresql://localhost:5432/scholarship
DB_USER=scholarship
DB_PASSWORD=change-me
JWT_SECRET=<generated-secret>
JWT_TTL_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
GUIDELINE_STORAGE_DIR=./data/guidelines
AI_BASE_URL=http://localhost:8000
AI_INTERNAL_TOKEN=<generated-service-secret>
AI_ENABLED=true
QDRANT_URL=http://localhost:6333
QDRANT_COLLECTION=scholarship_policy_chunks
EMBEDDING_MODEL=<configured-local-model>
LLM_ENABLED=false
LLM_PROVIDER=<configured-provider>
LLM_MODEL=<configured-model>
LLM_API_KEY=
```

Keep only relevant variables in each service. Provide a setup command or documented local model download/cache preparation; model installation can require connectivity once. No external scholarship API variable. Configure sample/dev profiles and avoid committing real credentials.

### 16.2 Run order

1. Start PostgreSQL and optionally Qdrant using Compose. Use bound local/private ports and persistent volumes.
2. Start backend via Maven wrapper, run/verify Flyway migrations; provision admin via safe bootstrap and seed demo data.
3. Start frontend with npm install/ci and dev server; complete core student/admin flow.
4. Start AI service in a Python virtual environment; install pinned requirements and configured embedding model.
5. Verify AI internal health, upload/index a sample guideline, run retrieval and optional LLM generation.
6. Run tests, build production frontend and backend JAR, document startup and known limitations.

Production-like optional deployment: static frontend, backend behind HTTPS, private AI/Qdrant/PostgreSQL, persistent source storage and backups. Local academic demo is the primary acceptance environment.

## 17. Development execution plan

Estimates assume a single developer comfortable with React/Spring Boot/Python, using coding assistance, working with a fresh or adaptable codebase. Budget is approximately 30–45 focused hours (roughly 10–15 days at 3 hours/day), subject to actual setup, data collection and debugging. Reuse existing working configuration/modules if present and compatible. Do not mistake this estimate for a measured delivery commitment.

| Phase | Work | Est. focused time | Exit gate |
|---|---|---:|---|
| 0 Foundation | Repo, Compose, schema, auth skeleton, configuration, Git checkpoint | 3–4 h | Backend and frontend start |
| 1 Auth/profile | Auth, roles, profile DTO/UI, ownership tests | 4–5 h | Register/login/profile |
| 2 Catalog/admin | Versioned draft CRUD, simple editor, source references, publication | 5–7 h | Admin publishes sample |
| 3 Eligibility/discovery | Typed AST engine, test matrix, detail, search/recommend/saves | 5–7 h | Explainable matching |
| 4 Preparation | Version-pinned draft/checklist, readiness and statuses | 3–4 h | Complete student flow |
| 5 Knowledge/RAG | Upload/index/metadata, Qdrant, retrieval, query router, optional model | 6–10 h | Cited answer and fallback |
| 6 QA/release | Fix bugs, error states, verify data, tests, demo README | 4–8 h | AC-01 through AC-18 documented |

**If time is shorter:** first build phases 0–4 with 3–5 labelled demo schemes; then integrate basic PDF/TXT retrieval with deterministic/excerpt fallback. Defer P1 entirely. Expand to 10–20 reviewed/labelled schemes only after end-to-end flow works. Do not spend days perfecting admin rule-editor UX or chatbot styling before engine and publication tests pass.

### 17.1 Definition of Done for every module

- Build passes, new migrations apply cleanly, relevant tests pass.
- DTOs, validation, authorization and error states exist before UI polish.
- No unrelated module or global UI redesign; keep existing behavior unless required.
- No TODO/fake API pretending to be implemented. Mock fixtures are clearly isolated.
- API contract and examples updated, readme updated where setup changes.
- Commit small changes with descriptive messages after each milestone; use a feature branch for risky changes.

Suggested Git baseline: initialize/check current repo, create a feature branch, commit working state before significant AI-generated modifications, review diff, and tag working milestone snapshots. Do not use destructive reset during implementation without explicit approval.

### 17.2 Coding-agent implementation policy

When using this document with Codex, treat P0 as mandatory and P1/P2 as forbidden-to-implement until requested.

1. Inspect the existing repository, dependencies, schemas and UI before editing. Identify what already works.
2. Report current state, planned changes, affected files and mapping to FR IDs.
3. Implement only the selected module/phase and its tests. Prefer reuse over replacing working code.
4. Keep data model, endpoint names, enum values, business rules and source-of-truth decisions aligned with this SRS. If contract must deviate, document exact reason before modifying downstream modules.
5. Do not introduce UiPath, RPA, external source APIs, scrapers, unapproved external account dependencies or new major frameworks.
6. Never generate invented real scheme details; use reviewed sources or explicitly labelled synthetic fixtures.
7. Run backend tests, frontend lint/build and relevant Python tests as available. Do not claim tests passed if not executed.
8. At phase completion, provide implemented requirements, test output, known gaps and next phase. Commit checkpoint only where authorized.
9. Preserve existing application design unless the user requests a redesign. Improve components incrementally, avoid broad styling changes and duplicate global CSS.

## 18. Demonstration dataset and walkthrough

### 18.1 Seed guidelines

Create a separate synthetic sample-data directory and text PDF/TXT sources containing fictional policies, with a DEMO notice at top. Seed one verified-or-demo current version per scholarship identity.

| Fictional scheme | Purpose of fixture |
|---|---|
| Demo PG Support | Income threshold, OBC/SC/ST, postgraduate, percentage OR CGPA |
| Demo Merit Award | Marks boundary and course restriction |
| Demo Inclusive Education Grant | Category/gender/disability optional/required condition paths |
| Demo Renewal Award | Fresh vs renewal application type |
| Demo Institution Assistance | Manual institution verification, unknown application window |
| Demo Closed Scheme | Eligibility PASS but window CLOSED |

Add verified real records only when administrators have actual source information. Dates in synthetic test fixtures must be fixed relative to a test Clock or explicitly current in demo setup, not hardcoded as supposed real-world deadlines.

### 18.2 Five-minute demo

1. Admin uploads a fictional or actual reviewed guideline, creates draft, configures criteria and source, previews then publishes.
2. Student logs in, enters partial degree/income details, views personalized matches.
3. Show one eligible, one not eligible and one missing-information outcome with exact conditions.
4. Update income or academic marks, check a changed outcome.
5. Open guideline Q&A, display citations; demonstrate fallback if model key absent.
6. Save opportunity, prepare checklist, mark available items, show readiness and official link/manual action.
7. Optional: publish a revised policy and show historical application draft warning.

## 19. Decisions replacing original SRS

| Original requirement | Revised decision |
|---|---|
| RPA UiPath and simulated portal | Removed; internal application-preparation checklist only |
| Application data export (Excel/PDF/JSON files) | Removed; structured private draft in application database |
| External scholarship data collection | Manual curated entry plus permitted guideline upload; no API or scraper |
| Redis optional | Removed |
| Duplicate eligibility columns and rule engine | One versioned JSON rule tree as authoritative policy |
| Simple AND-only eligibility | Nested typed conditions and four-state logic |
| LLM explanation on every evaluation | Deterministic Java explanations; AI only when useful |
| Generic profile completeness | Relevant missing rule fields and preparation readiness |
| Full student management/dashboard analytics | Minimal catalog admin and safe aggregate metrics |
| Unknown/closed/ineligible mixed | Explicit independent fields |
| Student document storage/verification | Self-reported checklist only |
| Automatic notifications, OCR, voice, external status | Deferred |
| Broad agentic/RPA claims | Controlled read-only assistant routing and source-aware retrieval; no autonomous external execution |

## 20. Final acceptance and known limitations

**Release P0 only when:**
- All mandatory requirements implemented or explicitly marked incomplete in release notes; all critical AC scenarios pass.
- Auth/ownership and policy publication tests pass, no critical security defects known.
- Every published real scheme has human-reviewed evidence; all synthetic schemes visibly marked.
- Both provider-configured (if available) and provider-disabled assistant modes are honest and verified.
- No dependency on actual portal APIs, UiPath, scraping, or external form automation.
- Source updates require administrator verification; timestamps show local knowledge freshness.
- Build/configuration/test instructions and demonstration dataset are supplied.

The platform does not guarantee scholarship availability, eligibility in the legal/official sense, successful applications, payment or approval. It relies on administrator-maintained evidence and self-reported student information. A verified guideline may later change outside the system; students should confirm details at the official provider before applying. Scanned-source interpretation, government integrations and live status are excluded. The academic rubric and real-model availability remain external constraints requiring team confirmation.

**Final product identity:** a small, maintainable, source-verifiable scholarship assistance platform where PostgreSQL provides exact facts, Java determines potential eligibility, Python/Qdrant retrieves guideline evidence, and the optional language model improves explanation without controlling decisions.
