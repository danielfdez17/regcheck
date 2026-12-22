# RegCheck — Practice 3 Project Report

**Generated:** 22-12-2026  
**Repositories:** `regcheck` (frontend), `regcheck-backend` (API) — separate Git repos, developed and deployed independently  
**URLs:** https://github.com/danielfdez17/regcheck, https://github.com/danielfdez17/regcheck-backend  
**Delivery tag:** `v1.0-practica3` on both repositories  
**Deployments (Railway):** https://regcheck-production.up.railway.app/, https://regcheck-backend-production.up.railway.app/  
**Version:** Practice 3 product delivery (from May 2026 MVP 0.1.0)  
**Status:** Functional GDPR compliance workspace; public API returned HTTP 502 on 22-12-2026  
**Primary audience:** Developers, reviewers, academic evaluators  
**Related Practice 1 report:** [[PROJECT-REPORT]] (`docs/obsidian/PROJECT-REPORT.md`, 22-05-2026)

---

## Table of contents

1. [Executive summary](#1-executive-summary)
2. [Academic context and deliverables](#2-academic-context-and-deliverables)
3. [Problem, solution, and use cases](#3-problem-solution-and-use-cases)
4. [Functional requirements](#4-functional-requirements)
5. [Scope and boundaries](#5-scope-and-boundaries)
6. [System architecture](#6-system-architecture)
7. [Technology stack](#7-technology-stack)
8. [Repository structure](#8-repository-structure)
9. [Data model and persistence](#9-data-model-and-persistence)
10. [GDPR catalog and rule engine](#10-gdpr-catalog-and-rule-engine)
11. [API reference](#11-api-reference)
12. [Authentication and authorization](#12-authentication-and-authorization)
13. [Frontend application](#13-frontend-application)
14. [User journeys](#14-user-journeys)
15. [Internationalization](#15-internationalization)
16. [Report export](#16-report-export)
17. [Configuration and environment](#17-configuration-and-environment)
18. [Development guide](#18-development-guide)
19. [Docker and deployment](#19-docker-and-deployment)
20. [Quality assurance and CI](#20-quality-assurance-and-ci)
21. [Documentation map](#21-documentation-map)
22. [Development chronology](#22-development-chronology)
23. [Academic compliance checklist](#23-academic-compliance-checklist)
24. [Roadmap — after Practice 3](#24-roadmap--after-practice-3)
25. [Security, risks, and limitations](#25-security-risks-and-limitations)
26. [Glossary](#26-glossary)
27. [Conclusion](#27-conclusion)

---

## 1. Executive summary

**RegCheck** (*Rules to actionable list translator*) is a web application that helps organizations turn GDPR obligations into an operational checklist. A signed-in user describes company context, receives recommended controls, tracks status, stores evidence metadata, and exports CSV, Markdown, PDF, or HTML reports.

Practice 3 does not start a new product. It takes the May 2026 MVP documented in [[PROJECT-REPORT]] and raises the bar from “this is what we would build” to “this is what the product does, and here is the proof.” The Practice 1 grade available to the author is **8/10**, with no written comments retained.

The delivered system still combines:

- A **Python + FastAPI** REST API with SQL persistence (`regcheck-backend`)
- A **React + TypeScript + Vite** single-page application (`regcheck`)
- **Multi-tenant authentication** (organization + user)
- A **deterministic rule engine** that maps company context to recommended controls
- **Assessment snapshots** that preserve checklist state, follow-up answers, and evidence over time

Practice 3 closed the gaps that the May report itself marked as partial or missing: persisted follow-up fields, native PDF export, a compliance score, hidden ISO 27001, full-stack Compose, a documented demo account, automated API tests, auth rate limiting, production JWT-secret refusal, security headers, and a GRC-style workspace UI.

The product is installable from the two READMEs, locally or with Docker. Practice 3 does not require a public internet deployment. Railway hosts the frontend and API; on 22-12-2026 the frontend URL returned HTTP 200 and the public API returned HTTP 502, so the authenticated demo of record remains local or containerized until the API responds.

**Strategic positioning:** RegCheck does not replace legal advice. It operationalizes regulation into checklists that SMEs can execute, while building an evidence trail suitable for internal audits and academic demonstration.

---

## 2. Academic context and deliverables

Practice 3 — *Del prototipo al producto* — asks the same Practice 1 group to install, complete, and demonstrate every original requirement, or to justify any change. Official deadline: **16 October 2026**. This report documents a late solo recovery delivery by **Daniel Fernández**.

| Practice 3 deliverable | How RegCheck addresses it |
|------------------------|---------------------------|
| **Technical memory (PDF)** | `docs/obsidian/practice-3/submission/P3_GrupoXX_Memoria.pdf` with sections 1–13 |
| **Demo video ≥ 10 minutes** | Script in `submission/VIDEO-SCRIPT.md`; recording still pending |
| **GitHub repository** | Two public repos; tag `v1.0-practica3` |
| **Traceability matrix** | Memory §9; requirement IDs `RF-01`…`RF-10`, `RNF-01`…`RNF-08` |
| **Installable product** | Dual README, `.env.example`, Compose, demo credentials |

Practice 1 mandatory items remain the baseline: web dashboard, GitHub, deployment, PDF documentation, and the historical Practice 2 roadmap. Practice 3 adds the requirement that each of those promises is implemented and demonstrable.

### Starting point from Practice 1

The original Practice 1 memory is not in the workspace. Requirements were reconstructed from the Practice 1 brief, the Obsidian knowledge base, the 22-05-2026 project report, and the current code. If the original memory appears with different wording, that list prevails and the `RF-xx` / `RNF-xx` identifiers stay stable.

May 2026 already had signup, company profile, rule recommendation, checklist, history, evidence metadata, and HTML/CSV/Markdown export. The May report recorded remaining gaps: native PDF, formal scoring, hide ISO 27001, automated tests, rate limiting, default-secret refusal, CSP, full-stack Compose, documented demo account, persisted follow-ups, and Hetzner instead of Railway.

### Relation to subject tool examples

Among the 15 suggested compliance tools, RegCheck remains closest to:

- **#02 GDPR/LOPD gap analyzer** — identifies gaps and produces an adaptation plan via checklist
- **#11 Cybersecurity audit simulator** — questionnaire-driven maturity output
- **#05 AI security policy generator** — concrete actions per control (without generative AI)

The differentiator is still **structured rule-to-checklist mapping** with **evidence metadata** and **persisted assessment history**, not a conversational LLM.

---

## 3. Problem, solution, and use cases

### 3.1 The problem

Organizations face three recurring pain points when approaching GDPR:

1. **Interpretation gap** — Legal text does not translate directly into engineering or HR tasks.
2. **Resource gap** — SMEs lack dedicated Data Protection Officers or compliance teams.
3. **Evidence gap** — Auditors require proof of implementation, not only policy documents.

Spreadsheets, generic templates, and consultants are either too abstract or too costly for small teams.

### 3.2 The solution

RegCheck implements a **guided intake → rule recommendation → checklist generation → lifecycle tracking → evidence linking → export** pipeline:

```mermaid
sequenceDiagram
    participant U as User
    participant FE as Frontend
    participant API as FastAPI
    participant DB as Database

    U->>FE: Sign up / log in
    FE->>API: POST /auth/signup or /login
    API->>DB: Create tenant + user
    API-->>FE: JWT + profile

    U->>FE: Configure company profile + follow-ups
    FE->>FE: Live preview (local state)
    U->>FE: Save assessment
    FE->>API: POST /gdpr/assessments
    API->>DB: Snapshot checklist JSON
    API-->>FE: Assessment ID + summary

    U->>FE: Update item status / evidence
    FE->>API: PATCH .../checklist-items/{id}
    API->>DB: Update snapshot
    API-->>FE: Refreshed assessment

    U->>FE: Export CSV / Markdown / PDF
    FE->>API: GET .../export?format=
    API-->>U: Downloadable report
```

### 3.3 Personas and use cases

| Persona | Goal | RegCheck flow |
|---------|------|---------------|
| **Startup founder** | Know minimum GDPR steps | Select startup profile → auto-recommended rules → high-priority checklist |
| **HR lead** | Employee data governance | Select HR department → employee data rules → evidence for access policies |
| **DevSecOps engineer** | Secure SDLC evidence | Enable development → DevSecOps controls → follow-up notes and CI evidence |
| **Cyber/SOC analyst** | Monitoring and IR | Service description mentions SOC → incident response checklist |
| **Consultant** | Repeatable client intake | New tenant per client → multiple saved assessments → export per engagement |
| **Academic evaluator** | Install and verify each requirement | README + demo account → local or Docker run → matrix and video |

### 3.4 Value delivered

| Output | Business value |
|--------|----------------|
| Prioritized checklist | Focus effort on high-impact controls first |
| Concrete actions | Each item includes *what to implement*, not only regulatory jargon |
| Evidence prompts | Each item states *what proof* auditors typically expect |
| Compliance score | Percentage of items marked `done` |
| Status tracking | Visual progress for management reporting |
| Export | CSV, Markdown, native PDF, and HTML print-to-PDF |

---

## 4. Functional requirements

Requirements were numbered for Practice 3 because the reconstructed Practice 1 list was not originally identified.

### 4.1 Functional requirements

| ID | Requirement | Status | Implementation notes |
|----|-------------|--------|----------------------|
| RF-01 | Web dashboard with visual assessment metrics | Done | KPI strip: score, open high priority, completed/total, saved assessments |
| RF-02 | Register and log in with email and password | Done | JWT; demo user seeded |
| RF-03 | Capture company context | Done | Type, departments, service, GDPR, cloud, buildings, VPN |
| RF-04 | Recommend applicable GDPR rules | Done | Deterministic engine in `catalog.py` |
| RF-05 | Prioritized checklist with actions and evidence prompts | Done | Catalog + enrichment layer |
| RF-06 | Dynamic follow-up questions | Done | Dedicated persisted profile fields |
| RF-07 | Save, reopen, list, and update owned assessments | Done | Creator-scoped history |
| RF-08 | Track `pending` / `in_progress` / `done` | Done | PATCH checklist item |
| RF-09 | Store evidence metadata | Done | Label, URL, notes |
| RF-10 | Export CSV, Markdown, and PDF | Done | Native PDF via fpdf2; HTML remains secondary |

### 4.2 Non-functional requirements

| ID | Requirement | Status | Notes |
|----|-------------|--------|-------|
| RNF-01 | Install from README | Done | Dual-repo README, demo account, full-stack Compose |
| RNF-02 | GitHub hygiene | Done | LICENSE, `.gitignore`, `.env.example`, tag `v1.0-practica3` |
| RNF-03 | Accessible deployment | Modified | Practice 1 asked for Hetzner; Railway is used. Practice 3 allows local/Docker. Public API returned 502 on 22-12-2026 |
| RNF-04 | Auth, isolation, validation, secrets | Done | Rate limit, production secret check, headers; residual CVEs documented |
| RNF-05 | Bilingual UI | Done | EN/ES shell |
| RNF-06 | Dockerized run path | Done | Per-repo Compose + `docker-compose.fullstack.yml` |
| RNF-07 | Professional documentation | Partial | Memory updated; video and campus submit remain |
| RNF-08 | Practice 2 roadmap | Done | Historical roadmap in [[PROJECT-REPORT]] §24; updated remainder in §24 of this report |

### 4.3 Justified modifications

**RF-03 / RF-04 — ISO/IEC 27001**  
Original reconstructed version: GDPR and ISO 27001 could be selected.  
Current version: only GDPR is offered; `iso_27001_control_baseline` is hidden.  
Reason: the catalog has no complete ISO control set. The May report already marked the rule for hiding.

**RF-06 — follow-up answers**  
May version: answers were concatenated into the service text.  
Current version: `development_lifecycle_notes`, `cloud_provider`, `cyber_monitoring_notes`, `physical_control_notes`, and `vpn_mfa_enabled` persist and reappear on reopen.

**RF-10 — PDF**  
May version: HTML print-to-PDF only.  
Current version: the API generates a native PDF. HTML print remains available.

**RNF-03 — deployment**  
Original: Hetzner. May: Railway. Practice 3: local/Docker is an accepted demo path. Public URLs are published; the API was not healthy on 22-12-2026.

**Scoring**  
Practice 3 adds `compliance_score_percent = round(done / total * 100)`. It is not a weighted maturity model.

### 4.4 Classification against the Practice 3 brief

A product is functional when it installs from the README, completes the main flow end to end, uses real persistence rather than mock screens, behaves reasonably on errors, and meets or justifies every Practice 1 requirement. Local verification on 19-12-2026 and 22-12-2026 covered that bar. Independent clean-machine install by a third party remains recommended before campus submit.

---

## 5. Scope and boundaries

### 5.1 In scope

- GDPR domain mode with seeded catalog (rules + checklist templates)
- Authenticated multi-tenant usage with per-user assessment ownership
- Company profile, operational toggles, and persisted follow-up answers
- Live UI preview before save; explicit persistence on save
- Status lifecycle and evidence metadata
- Compliance score and dashboard history
- Native CSV, Markdown, and PDF export plus client HTML
- Bilingual UI shell (English + Spanish)
- Dockerized frontend, backend, and full-stack Compose
- Local workflow: frontend `:3001`, backend `:8000`, SQLite for `make dev`
- Railway deployment of both services
- Automated API tests, CI, and dependency audit

### 5.2 Out of scope (Practice 3)

| Item | Rationale |
|------|-----------|
| File upload for evidence | Metadata/URLs only; reduces storage and malware risk |
| LLM chat / policy analysis | Would displace original requirements |
| ISO 27001 full support | Hidden until a real control set exists |
| NIS2 / ENS modules | Historical Practice 2 roadmap |
| Role-based access within tenant | Single owner model per signup |
| Email verification / password reset / MFA | Not implemented |
| Account deletion / retention automation | Documented limitation |
| Hetzner VPS | Not completed; Practice 3 accepts local/Docker |

### 5.3 Known technical debt

- **Split repositories:** full-stack Compose now exists, but clones must still be siblings
- **Dual database story:** Docker/Railway use PostgreSQL; `make dev` uses SQLite
- **Schema migrations:** Alembic is listed; startup uses `create_all` plus a SQLite `ALTER` guard
- **API content language:** checklist titles stay English; the UI is localized
- **JWT in `sessionStorage`:** XSS remains the main token-theft surface
- **In-memory rate limit:** does not survive multiple workers
- **Cloud provider field:** persisted `AWS` value is stored, but the GRC input is too narrow in the current UI
- **Public API:** Railway frontend was up on 22-12-2026; API health returned 502
- **Residual CVEs:** `starlette`, `python-jose`, `ecdsa`, `pyasn1` documented in the memory

---

## 6. System architecture

### 6.1 High-level components

```mermaid
flowchart TB
    subgraph Browser
        SPA[React SPA]
        SS[sessionStorage JWT]
    end

    subgraph FE["regcheck — frontend"]
        VITE[Vite dev :3001]
        NGX[nginx prod :3001]
    end

    subgraph BE["regcheck-backend — API :8000"]
        R1[health]
        R2[auth]
        R3[gdpr]
        MW[CORS + security headers]
        LIFE[lifespan: settings check + initialize_database]
    end

    subgraph Persistence
        PG[(PostgreSQL 16 — Docker / Railway)]
        SQL[(SQLite — local make dev)]
    end

    SPA --> SS
    SPA --> VITE
    SPA --> NGX
    VITE -->|direct VITE_API_BASE_URL| MW
    NGX -->|/api proxy| MW
    MW --> R2 & R3
    R1 & R2 & R3 --> PG
    R1 & R2 & R3 --> SQL
    LIFE --> PG & SQL
```

### 6.2 Request lifecycle (backend)

1. **Startup** — `lifespan` calls `assert_secure_runtime_settings()` then `initialize_database()`:
   - `SQLModel.metadata.create_all`
   - SQLite migration guard for `created_by_user_id`
   - Idempotent seed of domain mode, rules, checklist items
   - Optional demo user seed when `REGCHECK_SEED_DEMO_USER=true`
2. **Request** — FastAPI route → `Depends(get_session)` → business logic → commit
3. **Auth** — `Depends(get_current_user)` decodes JWT, loads user, returns `CurrentUser`
4. **GDPR** — `AssessmentOwner(tenant_id, user_id)` scopes all reads/writes
5. **Auth routes** — login/signup also pass `enforce_auth_rate_limit`

### 6.3 Runtime topologies

| Mode | Commands | Frontend | Backend | Database | Hot reload |
|------|----------|----------|---------|----------|------------|
| Local split | `make dev` in both repos | `:3001` Vite | `:8000` Uvicorn `--reload` | SQLite `regcheck.db` | Yes |
| Full stack | `make up-fullstack` in `regcheck` | `:3001` nginx → backend | `:8000` | PostgreSQL volume | No |
| Frontend Docker | `make up` in `regcheck` | `:3001` nginx → host API | host `:8000` | Backend DB unchanged | No |
| Backend Docker | `make up` in `regcheck-backend` | — | `:8000` | PostgreSQL volume | No |
| Railway | Deploy each repo | SPA + nginx `/api` proxy | FastAPI + managed Postgres | PostgreSQL | No |

**Health endpoint:** `GET /api/v1/health`

### 6.4 CORS and browser security

- **Local dev:** browser calls `VITE_API_BASE_URL`; CORS allowlist from `REGCHECK_CORS_ORIGINS` and `REGCHECK_FRONTEND_ORIGIN`
- **Production Docker / Railway:** browser uses same-origin `/api/...`; nginx proxies to the backend
- **Railway regex:** `REGCHECK_CORS_ORIGIN_REGEX` defaults to `^https://[a-zA-Z0-9.-]+\.up\.railway\.app$`
- Credentials: `allow_credentials=False` (JWT in `Authorization` header)
- Frontend nginx CSP: `default-src 'self'; connect-src 'self'; font-src 'self'`
- Fonts are self-hosted IBM Plex files under `frontend/public/fonts/`

---

## 7. Technology stack

### 7.1 Backend

| Component | Package / tool | Version | Role |
|-----------|----------------|---------|------|
| Runtime | Python | 3.12 | Language |
| Framework | FastAPI | 0.115.12 | HTTP API, OpenAPI, validation |
| Server | Uvicorn | 0.34.0 | ASGI server |
| Settings | pydantic-settings | 2.8.1 | `REGCHECK_*` env config |
| ORM | SQLModel | 0.0.24 | Models + sessions |
| Migrations | Alembic | 1.15.1 | Listed; startup still uses `create_all` |
| PostgreSQL driver | psycopg | 3.2.10 | Docker / Railway DB |
| Password hashing | bcrypt | 4.0.1 | Signup/login |
| JWT | python-jose | 3.4.0 | Bearer tokens |
| PDF | fpdf2 | 2.8.8 | Native assessment export |
| Tests | pytest, httpx | 9.0.3 / 0.28.1 | API tests |
| Audit | pip-audit | 2.9.0 | Known CVEs |
| Linting | Pylint | 3.3.5 | Static analysis |

### 7.2 Frontend

| Component | Package | Version | Role |
|-----------|---------|---------|------|
| UI library | React | 18.3.1 | Components |
| Language | TypeScript | 5.6.3 | Type safety |
| Bundler | Vite | 6.0.11 | Dev server + production build |
| i18n | i18next / react-i18next | 26.7.2 / 17.0.7 | Translations |
| Icons | react-icons | 5.6.0 | UI icons |
| Type | IBM Plex Sans / Mono | self-hosted woff2 | GRC workspace chrome |
| Lint | ESLint + typescript-eslint | 8.x | Zero-warning policy |

### 7.3 Infrastructure

| Component | Details |
|-----------|---------|
| **regcheck** containers | nginx `:3001`, proxies `/api` to `REGCHECK_API_BASE_URL` |
| **regcheck-backend** containers | `postgres` + `backend` |
| Full-stack overlay | `docker-compose.fullstack.yml` in the frontend repo; sibling backend clone required |
| Frontend prod image | Node build → nginx template + entrypoint |
| Backend image | Python 3.12-slim, `/opt/venv`, listens on `PORT` (default 8000) |
| CI | Frontend: typecheck/lint/build; backend: compile, pylint, pytest, pip-audit |
| Deploy | Railway (`railway.json` in each repo) |
| Package manager | pnpm 11.1.1 |

### 7.4 Design decisions

| Decision | Choice | Why |
|----------|--------|-----|
| Two Git repos | Keep the May split | Independent deploy and CI; docs live in `regcheck` |
| SPA vs Next.js | Vite + React | Existing MVP tree |
| Production API routing | nginx `/api` proxy | Same-origin calls; CSP `connect-src 'self'` |
| PostgreSQL driver | psycopg v3 | Installed driver; Railway `postgresql://` URLs are rewritten |
| JSON snapshots | `compliance_assessments.checklist_items` | Preserve history when catalog templates change |
| JWT in sessionStorage | Not httpOnly cookies | Simpler SPA auth |
| Deterministic engine | No LLM in Practice 3 | Explainable recommendations; original requirements first |
| Demo seed | `demo@example.com` | Academic evaluation account; disable outside the course |
| GRC visual refresh | Slate workspace, IBM Plex | Practice 3 product polish without new pages |

---

## 8. Repository structure

### 8.1 `regcheck` (frontend)

```
regcheck/
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── gdpr-playground.tsx
│   │   ├── components/             # auth, shell, dashboard, checklist, sidebar
│   │   ├── lib/                    # API client, base URL, metrics, HTML export
│   │   └── i18n/locales/{en,es}/
│   ├── public/fonts/               # IBM Plex woff2
│   ├── nginx.conf.template
│   └── Dockerfile
├── docs/obsidian/
│   ├── PROJECT-REPORT.md           # Practice 1 / May 2026 report
│   ├── practice-3/                 # Requirements, memory, this report
│   └── reports/
├── docker-compose.yml
├── docker-compose.fullstack.yml
├── railway.json
├── Makefile
└── README.md
```

### 8.2 `regcheck-backend` (API)

```
regcheck-backend/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/v1/                 # auth, gdpr, health
│   │   ├── auth/                   # JWT, password policy, demo seed
│   │   ├── core/                   # settings, security headers, rate limit
│   │   ├── db/
│   │   └── gdpr/                   # catalog, assessments, CSV/MD/PDF export
│   ├── tests/
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── Dockerfile
├── docker-compose.yml
├── railway.json
├── Makefile
└── README.md
```

---

## 9. Data model and persistence

### 9.1 Entity-relationship overview

```mermaid
erDiagram
    tenants ||--o{ users : has
    tenants ||--o{ compliance_assessments : owns
    users ||--o{ compliance_assessments : creates
    domain_modes ||--o{ rule_options : contains
    rule_options ||--o{ checklist_items : maps
    compliance_assessments }o--|| domain_modes : uses
```

### 9.2 Table reference

The May schema remains: `tenants`, `users`, `domain_modes`, `rule_options`, catalog `checklist_items`, and snapshot table `compliance_assessments`.

Practice 3 additions live mainly inside JSON:

| Location | Field | Purpose |
|----------|-------|---------|
| `company_profile` | follow-up notes and `cloud_provider` | Persist RF-06 answers |
| `company_profile` | `vpn_mfa_enabled` | VPN follow-up flag |
| Assessment summary | `compliance_score_percent` | `round(done / total * 100)` |

Snapshot columns still include `tenant_id`, `created_by_user_id`, `selected_rule_ids`, `recommended_rule_ids`, `checklist_items`, and denormalized counters.

### 9.3 Seeding policy

- Runs on every startup via `initialize_database()`
- Idempotent: existing IDs are skipped
- Seed source: `backend/app/gdpr/seed_data.py`
- Demo user is created or left intact when seeding is enabled
- User assessments are not overwritten

Demo account:

| Field | Value |
|-------|-------|
| Email | `demo@example.com` |
| Password | `DemoRegCheck1!` |
| Organization | RegCheck Demo Org |

### 9.4 Assessment snapshot semantics

On save, the API builds the checklist, merges recommended rules with selected rules, computes the summary, and stores a frozen JSON copy. Later catalog changes do not rewrite old assessments. Item PATCH updates mutate only that snapshot. After save, the UI replaces local selected rules with the persisted set so recommended controls remain visible.

---

## 10. GDPR catalog and rule engine

### 10.1 Seeded rules (10; 9 visible)

| Rule ID | Label | Trigger context |
|---------|-------|-----------------|
| `personal_data_processing` | Personal data processing | Always recommended baseline |
| `devsecops_secure_sdlc` | DevSecOps secure SDLC | Development dept; software keywords in service text |
| `cloud_security_controls` | Cloud security controls | `uses_cloud`; cloud keywords |
| `physical_access_and_video_control` | Physical access and cameras | `has_physical_buildings` |
| `remote_work_vpn_and_password_policy` | Remote VPN and password policy | `supports_remote_work_vpn` |
| `security_monitoring_incident_response` | Security monitoring and incident response | Cyber dept; cyber/SOC keywords |
| `satellite_systems_and_telemetry_security` | Satellite and telemetry security | Satellites dept / satellite keywords |
| `web_platform_security_and_privacy` | Website security and privacy | Web / audit keywords |
| `employee_data_and_access_governance` | Employee data and access governance | HR department |
| `iso_27001_control_baseline` | ISO/IEC 27001 control baseline | Seeded but hidden |

`iso_27001_control_baseline` remains in the seed for historical compatibility and is excluded by `HIDDEN_RULE_IDS`. The selector returns GDPR as the only framework.

### 10.2 Seeded checklist items (23; 21 visible)

| Item ID | Rule | Priority |
|---------|------|----------|
| `document-processing-activities` | `personal_data_processing` | high |
| `publish-privacy-policy` | `personal_data_processing` | high |
| `track-retention-periods` | `personal_data_processing` | medium |
| `define-dsr-process` | `personal_data_processing` | high |
| `assign-privacy-owner` | `personal_data_processing` | medium |
| `devsecops-threat-modeling` | `devsecops_secure_sdlc` | high |
| `devsecops-pipeline-security` | `devsecops_secure_sdlc` | high |
| `cloud-iam-hardening` | `cloud_security_controls` | high |
| `cloud-shared-responsibility` | `cloud_security_controls` | medium |
| `physical-badge-governance` | `physical_access_and_video_control` | high |
| `camera-retention-policy` | `physical_access_and_video_control` | medium |
| `vpn-hardening` | `remote_work_vpn_and_password_policy` | high |
| `password-policy-enforcement` | `remote_work_vpn_and_password_policy` | medium |
| `soc-log-coverage` | `security_monitoring_incident_response` | high |
| `incident-response-tests` | `security_monitoring_incident_response` | high |
| `satellite-telemetry-encryption` | `satellite_systems_and_telemetry_security` | high |
| `satellite-supplier-assurance` | `satellite_systems_and_telemetry_security` | medium |
| `web-consent-management` | `web_platform_security_and_privacy` | high |
| `web-tls-and-security-headers` | `web_platform_security_and_privacy` | medium |
| `hr-access-minimization` | `employee_data_and_access_governance` | high |
| `hr-legal-basis-catalog` | `employee_data_and_access_governance` | medium |
| `iso-risk-register` | `iso_27001_control_baseline` | high |
| `iso-statement-of-applicability` | `iso_27001_control_baseline` | medium |

ISO items stay seeded but unreachable while the parent rule is hidden. Visible items still carry priority `high` / `medium` / `low`, a concrete action, and an evidence request.

### 10.3 Enrichment layer

`CHECKLIST_ENRICHMENTS` in `catalog.py` adds `concrete_action` and `evidence_request`. Other items receive generic fallback strings derived from the title.

### 10.4 Recommendation algorithm

`recommend_rule_ids(company_profile)`:

1. Start with `personal_data_processing`
2. Scan `service_description` for keyword hints
3. Map departments
4. Map requested frameworks
5. Append cloud, buildings, and VPN rules
6. Deduplicate, then keep only IDs present in the visible catalog

On persist, recommended IDs are merged with the user’s selection so a saved assessment keeps the recommended set.

### 10.5 Company profile schema

```json
{
  "company_type": "startup",
  "department_types": ["development"],
  "service_description": "SOC monitoring with cloud workloads",
  "requested_frameworks": ["gdpr"],
  "uses_cloud": true,
  "has_physical_buildings": false,
  "supports_remote_work_vpn": false,
  "development_lifecycle_notes": "Threat modeling in CI",
  "cloud_provider": "AWS",
  "cyber_monitoring_notes": "SIEM with 24/7 on-call",
  "physical_control_notes": "",
  "vpn_mfa_enabled": false
}
```

Follow-up questions appear from context: development notes, cloud provider, cyber monitoring notes, physical-control notes, and VPN MFA.

---

## 11. API reference

Base URL: `http://localhost:8000/api/v1`  
Auth: `Authorization: Bearer <jwt>` except health, signup, and login.

Swagger: `http://localhost:8000/api/docs`  
Public Swagger, when the API is healthy: `https://regcheck-backend-production.up.railway.app/api/docs`

### 11.1 Health

`GET /health` → `{ "status": "ok" }`

### 11.2 Authentication

| Method | Path | Result |
|--------|------|--------|
| POST | `/auth/signup` | 201 + JWT; 409 duplicate email; 422 weak password; 429 rate limit |
| POST | `/auth/login` | 200 + JWT; 401 generic invalid credentials; 429 rate limit |
| GET | `/auth/me` | Current user |
| POST | `/auth/logout` | Client clears token |

Password policy: 12–128 characters; upper, lower, digit, symbol; no spaces.

### 11.3 GDPR

| Method | Path | Result |
|--------|------|--------|
| GET | `/gdpr/rule-selector` | Domain, visible rules, profile options |
| POST | `/gdpr/checklists` | Preview without persistence |
| POST | `/gdpr/assessments` | Create snapshot |
| GET | `/gdpr/assessments/latest` | Latest owned assessment or `null` |
| GET | `/gdpr/assessments?limit=50` | History |
| GET | `/gdpr/assessments/{id}` | Reopen; 404 if missing or not owned |
| PATCH | `/gdpr/assessments/{id}` | Regenerate, preserving status/evidence for unchanged items |
| PATCH | `/gdpr/assessments/{id}/checklist-items/{item_id}` | Status and evidence |
| GET | `/gdpr/assessments/{id}/export?format=csv\|markdown\|pdf` | Download persisted report |

Unauthenticated GDPR calls return 401. Cross-user access returns 404.

### 11.4 Assessment summary metrics

| Field | Meaning |
|-------|---------|
| `selected_rule_count` | Rules in the assessment |
| `total_items` / `done_items` | Checklist progress |
| `high_priority_items` / `high_priority_done_items` | High-priority progress |
| `compliance_score_percent` | Rounded done/total percentage |
| `recommended_rule_count` | Engine recommendations |

---

## 12. Authentication and authorization

### 12.1 Signup flow

The client validates the password policy, the API validates again, creates tenant + user, and returns a JWT stored in `sessionStorage`.

### 12.2 JWT payload

| Claim | Content |
|-------|---------|
| `sub` | User ID |
| `tenant_id` | Organization ID |
| `email` | User email |
| `exp` | Default 480 minutes |

Algorithm `HS256`. Secret: `REGCHECK_JWT_SECRET_KEY`. In `REGCHECK_ENVIRONMENT=production`, startup fails if the secret is empty or still `change-me-in-production`.

### 12.3 Authorization model

| Resource | Scope |
|----------|-------|
| Assessments | `created_by_user_id` must match the current user |
| Tenant | Implicit via the user record |
| Catalog | Shared read-only seed data |

There are no admin roles. Login errors do not reveal whether the email exists.

### 12.4 Password policy

Aligned in `backend/app/auth/password_policy.py` and `frontend/src/auth/password-policy.ts`.

---

## 13. Frontend application

### 13.1 Application states

```mermaid
stateDiagram-v2
    [*] --> Unauthenticated
    Unauthenticated --> Authenticated: login/signup
    Authenticated --> Dashboard: default view
    Dashboard --> Editor: create or open assessment
    Editor --> Dashboard: return to dashboard
    Authenticated --> Unauthenticated: logout / 401
```

### 13.2 Component catalog

| Component / module | Responsibility |
|--------------------|----------------|
| `App.tsx` | Auth gate; Dashboard / Assessments navigation |
| `auth-page.tsx` | Split GRC login/signup screen |
| `home-content.tsx` | Page header, KPI strip, assessment table |
| `gdpr-playground.tsx` | Two-column editor, save, export bar |
| `live-backend-input-sidebar.tsx` | Company profile and follow-ups |
| `checklist-item.tsx` | Status, collapsed evidence form, saved evidence |
| `app-shell.tsx` | Navbar with in-app view switching |
| `regcheck-api.ts` | Typed HTTP client |
| `api-base-url.ts` | Dev direct URL vs same-origin `/api` |
| `report-export.ts` | Client HTML report |

Internal hash routes `#overview` and `#playground` remain; visible labels are Dashboard and Assessments.

### 13.3 Live dashboard pattern

1. Profile edits update a local preview
2. Save persists via POST or PATCH
3. The UI syncs selected rules from the API response
4. Item status and evidence PATCH the saved assessment
5. Dashboard metrics read the latest persisted history when the editor is closed
6. CSV / Markdown / PDF export require a saved assessment; HTML can use live state

### 13.4 Theming and layout

- Light / dark / system; default dark
- IBM Plex Sans and Mono, self-hosted
- Desktop: profile panel always visible
- Narrow screens: labeled profile drawer
- Evidence form stays collapsed until add or edit

---

## 14. User journeys

### 14.1 First-time user

1. Open the app and sign up, or use the demo account
2. Land on the dashboard
3. Create an assessment and fill company context
4. Answer follow-up questions that appear
5. Save; confirm recommended rules and checklist items
6. Mark a control done and add evidence metadata
7. Export PDF
8. Return to the dashboard and confirm the score

### 14.2 Returning user with history

1. Log in; token restored from `sessionStorage`
2. Open the latest assessment from the table
3. Confirm follow-ups, status, and evidence survived
4. Update an item and return to the dashboard

### 14.3 Academic demo journey

Documented demo path:

1. `demo@example.com` / `DemoRegCheck1!`
2. Profile: `startup`, `development`, service `SOC monitoring with cloud workloads`, cloud on
3. Follow-ups: `Threat modeling in CI`, `AWS`, `SIEM with 24/7 on-call`
4. Expect four recommended rules and eleven items
5. Show invalid login, EN/ES switch, and PDF export

On 22-12-2026 this journey was rechecked locally. Public Railway UI loaded; authenticated API calls through the public proxy failed with 502.

### 14.4 Consultant workflow

Create one tenant per client, save assessments, export PDF/CSV per engagement, and keep evidence URLs as a lightweight audit trail.

---

## 15. Internationalization

### 15.1 Stack

- `i18next` + `react-i18next`
- Detector key `regcheck-locale`
- `LocaleSync` sets `document.documentElement.lang`

### 15.2 Namespaces

| Namespace | Contents |
|-----------|----------|
| `common` | Brand, Dashboard/Assessments nav, theme, actions |
| `auth` | Split login/signup copy |
| `home` | Dashboard, KPIs, history table |
| `playground` | Profile, checklist, export |
| `errors` | Load and network failures |

### 15.3 Locales

| Code | Status |
|------|--------|
| `en` | Complete for shipped namespaces |
| `es` | Complete for shipped namespaces |

Practice 3 rewrote EN/ES strings to remove MVP, Playground, SQLite, and backend-input language.

### 15.4 What is not translated

Rule labels and checklist titles still come from the English seed. Login error text from the API can remain English (`Invalid email or password.`).

---

## 16. Report export

### 16.1 Mechanisms

| Format | Where | Requirement |
|--------|-------|-------------|
| HTML | `frontend/src/lib/report-export.ts` | Live or saved state |
| CSV | `GET .../export?format=csv` | Saved assessment |
| Markdown | `GET .../export?format=markdown` | Saved assessment; includes follow-ups |
| PDF | `GET .../export?format=pdf` | Saved assessment; native fpdf2 file starting with `%PDF` |

Export actions appear after save. Draft preview ID `draft-preview` does not offer server export.

### 16.2 Academic alignment

Exports are product reports, not the Practice 3 memory. They include assessment identity, company context, follow-up answers, recommended rules, checklist status, and evidence metadata.

### 16.3 Data sources

| Section | Source |
|---------|--------|
| Checklist + status | Persisted snapshot |
| Evidence | Per-item `evidence_entries` |
| Follow-ups | `company_profile` JSON |
| Score | `compliance_score_percent` |

---

## 17. Configuration and environment

### 17.1 Frontend (`regcheck/.env.example`)

| Variable | Default | Used by |
|----------|---------|---------|
| `FRONTEND_PORT` | 3001 | Docker / Vite |
| `VITE_API_BASE_URL` | `http://localhost:8000` | Vite dev / preview |
| `REGCHECK_API_BASE_URL` | `http://localhost:8000` | nginx `/api` upstream |
| Full-stack `POSTGRES_*`, JWT, seed flags | see example | `make up-fullstack` |

On Railway, set `REGCHECK_API_BASE_URL` to the backend URL. The SPA still calls same-origin `/api`.

### 17.2 Backend (`regcheck-backend/.env.example`)

| Variable | Purpose |
|----------|---------|
| `REGCHECK_DATABASE_URL` | SQLite or PostgreSQL |
| `DATABASE_URL` / `DATABASE_PRIVATE_URL` | Railway Postgres; rewritten to `postgresql+psycopg://` |
| `DEV_BACKEND_DATABASE_URL` | Local SQLite |
| `REGCHECK_JWT_SECRET_KEY` | JWT secret |
| `REGCHECK_ENVIRONMENT` | `development` or `production` |
| `REGCHECK_SEED_DEMO_USER` | Seed the documented demo account |
| `REGCHECK_AUTH_RATE_LIMIT_PER_MINUTE` | Default 20 |
| `PORT` | Container listen port |

### 17.3 Backend settings

Settings use prefix `REGCHECK_`, `extra="ignore"`, and aliases for Railway database URLs. `normalize_database_url()` rewrites `postgres://` and `postgresql://` to the installed psycopg driver.

---

## 18. Development guide

### 18.1 Prerequisites

- Node.js 22 + pnpm 11, or Docker
- Python 3.12
- Sibling clones:

```text
parent/
  regcheck/
  regcheck-backend/
```

### 18.2 First-time setup

```bash
cd regcheck-backend && cp .env.example .env && make install && make dev
cd regcheck && cp .env.example .env && make install && make dev
```

Full stack:

```bash
cd regcheck
cp .env.example .env
make up-fullstack
```

UI: http://localhost:3001  
API docs: http://localhost:8000/api/docs  
Demo: `demo@example.com` / `DemoRegCheck1!`

### 18.3 Make targets — frontend

| Target | Description |
|--------|-------------|
| `dev` | Vite on `:3001` |
| `up` / `dev-docker` | Frontend container |
| `up-fullstack` | Frontend + backend + Postgres |
| `ci` | typecheck + lint + build |
| `audit` | `pnpm audit --prod` |

### 18.4 Make targets — backend

| Target | Description |
|--------|-------------|
| `dev` | Uvicorn reload, SQLite |
| `up` / `dev-docker` | Postgres + backend |
| `test` | pytest |
| `pylint` | Static analysis |
| `ci` | compile + pylint + pytest |
| `audit` | pip-audit |

### 18.5 Git workflow

Frontend keeps `vendor/scripts` helpers. Delivery tag: `v1.0-practica3`.

---

## 19. Docker and deployment

### 19.1 Railway

| Service | Repo | URL | 22-12-2026 check |
|---------|------|-----|------------------|
| Frontend | `regcheck` | https://regcheck-production.up.railway.app/ | HTTP 200 |
| Backend | `regcheck-backend` | https://regcheck-backend-production.up.railway.app/ | HTTP 502 |

Each repo has `railway.json` pointing at its Dockerfile. The frontend proxies `/api` to `REGCHECK_API_BASE_URL`. The backend must receive a Postgres URL and listen on Railway `PORT`.

Known deploy failures fixed or diagnosed during Practice 3:

- Backend crash `No module named 'psycopg2'` when a Railway URL was not rewritten to psycopg v3
- Frontend Vite failure `Could not resolve "./api-base-url"` on an old May commit that lacked `frontend/src/lib/api-base-url.ts` because `lib/` was gitignored

### 19.2 Full-stack Compose

`make up-fullstack` builds:

1. PostgreSQL 16
2. Backend from `../regcheck-backend`
3. Frontend nginx proxying to `http://backend:8000`

### 19.3 Per-repo Compose

Backend Compose runs Postgres + API. Frontend Compose runs nginx and expects a reachable API. Dev overlays enable reload / Vite.

### 19.4 Production images

Frontend: frozen pnpm install, Vite build with empty `VITE_API_BASE_URL`, nginx entrypoint.  
Backend: venv install of `requirements.txt`, non-root user, `uvicorn` on `${PORT:-8000}`.

### 19.5 Hetzner

Still not provisioned. Practice 3 accepts local or container execution. A later VPS path remains: Docker on Ubuntu, both repos, TLS reverse proxy, strong secrets, demo seed disabled.

---

## 20. Quality assurance and CI

### 20.1 Local gates

| Repo | Command | Validates |
|------|---------|-----------|
| `regcheck` | `make ci` | typecheck, lint, Vite build |
| `regcheck` | `make audit` | production npm advisories |
| `regcheck-backend` | `make test` | pytest |
| `regcheck-backend` | `make ci` | compile, pylint, pytest |
| `regcheck-backend` | `make audit` | pip-audit |

### 20.2 GitHub Actions

Frontend: install → typecheck → lint → build.  
Backend: install → build → pylint → pytest → pip-audit (`continue-on-error`).

Triggers: push to `main`, `develop`, `fix/**`, `feat/**`; PRs to `main`/`develop`.

### 20.3 Automated tests

Backend tests cover signup/login, password policy, rule selector, assessment create/update, isolation, CSV/Markdown/PDF export, production secret refusal, auth rate limit, and Railway database URL rewriting. On 22-12-2026, 15 pytest cases passed and pylint stayed at 10.00/10.

Frontend has no component unit-test suite; CI relies on typecheck, lint, and production build. UI journeys were verified manually in the browser.

### 20.4 Manual verification (Practice 3)

Covered flows: invalid login, demo login, dashboard metrics, create/open assessment, follow-ups, status change, evidence save, PDF export, EN/ES, light/dark, and a narrow mobile layout. After save, recommended rules stay visible. Dashboard metrics match the latest persisted assessment.

Link checks on 22-12-2026: both GitHub repos public; tags resolve to frontend `3f72071` and backend `4b6eab0`.

---

## 21. Documentation map

| Document | Description |
|----------|-------------|
| [[PROJECT-REPORT]] | May 2026 MVP report |
| `practice-3/PROJECT-REPORT.md` | This Practice 3 report |
| `practice-3/REQUIREMENTS.md` | Numbered RF/RNF list and classification |
| `practice-3/ADMIN.md` | Late-submit and group-number assumptions |
| `practice-3/submission/P3_GrupoXX_Memoria.md` | Academic memory source |
| `practice-3/submission/VIDEO-SCRIPT.md` | Demo script |
| `practice-3/submission/SUBMISSION-CHECKLIST.md` | Campus checklist |
| `practice-3/screenshots/` | Memory figures |
| `docs/obsidian/reports/DD-MM-YYYY.md` | Daily logs |
| `README.md` in each repo | Install and run |
| `Práctica_3_Evolve.pdf` | Practice 3 brief |

---

## 22. Development chronology

May 2026 history is in [[PROJECT-REPORT]] §22. Practice 3 recovery work:

### 19-12-2026 — Close Practice 1 gaps

- Reconstruct and classify `RF-xx` / `RNF-xx`
- Persist follow-up fields; add compliance score
- Native PDF export; include follow-ups in Markdown/PDF
- Hide ISO 27001; seed demo user
- Full-stack Compose and rewritten READMEs
- Rate limit, production secret check, security headers, pytest, pip-audit
- Fix rule sync after save and dashboard metrics outside the editor
- Draft memory, video script, and submission checklist

### 20-12-2026 — GRC workspace UI

- Replace MVP visual language with a quiet GRC workspace
- Split login, KPI dashboard, two-column assessment editor
- EN/ES copy rewrite; self-hosted IBM Plex
- Browser verification of login, dashboard, assessment, i18n, themes, mobile

### 22-12-2026 — Deploy, tag, and documentation review

- Diagnose Railway backend `psycopg2` crash and frontend missing `api-base-url` on an old commit
- Keep `frontend/src/lib` tracked; listen on `PORT`; rewrite Railway DB URLs
- Publish tag `v1.0-practica3`
- Recheck public URLs: frontend 200, API 502
- Update the memory, recapture figures, write this report

Daily details: `docs/obsidian/reports/19-12-2026.md`, `20-12-2026.md`, `22-12-2026.md`, and the matching backend reports.

---

## 23. Academic compliance checklist

Practice 3 brief checks:

| Check | Status on 22-12-2026 |
|-------|----------------------|
| Memory has sections 1–13 | Yes |
| Cover includes repos and video placeholder | Yes; video link still pending |
| Deployed URLs stated | Yes |
| Traceability covers every RF/RNF | Yes |
| AI use declared | Yes, in the memory |
| Filename `P3_GrupoXX_Memoria.pdf` | Yes; group number still `XX` |
| Repos public, README installable | Yes |
| Tag `v1.0-practica3` | Published; move the tag if later documentation commits are part of the delivery |
| No real secrets in the tree | Demo password is documented on purpose |
| Video ≥ 10 minutes | Pending |
| Campus submit | Pending |
| Late-submit acceptance | Pending teacher confirmation |

**Live demo checklist:**

- [x] Local signup/login
- [x] Create assessment with development + cloud + SOC text
- [x] Persist follow-ups, status, and evidence
- [x] Dashboard score matches saved work
- [x] Export CSV, Markdown, PDF, HTML
- [ ] Public authenticated demo on Railway (API 502 on 22-12-2026)
- [ ] Record ≥ 10 minute video

---

## 24. Roadmap — after Practice 3

Practice 3 deliberately did not add LLM, DPIA, or NIS2 features while original requirements were open. Remaining work, in order:

### 24.1 Near term

| # | Item | Why |
|---|------|-----|
| 1 | Restore a healthy public API | Current Railway API returned 502 |
| 2 | Widen the cloud-provider field | Value persists; control is hard to read |
| 3 | Record the demo video and submit campus files | Mandatory deliverables |
| 4 | Independent README install on a clean machine | Practice 3 functional definition |

### 24.2 Security and platform

- Replace python-jose with PyJWT and plan a FastAPI/Starlette upgrade
- httpOnly cookies or shorter token TTL
- Shared rate-limit store for multiple workers
- Alembic migrations instead of `create_all`
- Disable demo seed and rotate secrets outside the course

### 24.3 Product

- Translated catalog
- File evidence upload
- Tenant roles
- Account deletion and retention
- NIS2 / ENS modules
- Optional LLM assistant for checklist explanation

The May Practice 2 roadmap in [[PROJECT-REPORT]] §24 remains the historical Practice 1 deliverable. Native PDF from that list is now implemented.

---

## 25. Security, risks, and limitations

### 25.1 Security controls implemented

- bcrypt hashes; password never stored in clear text
- Password policy on signup
- JWT expiry
- Per-user assessment isolation with 404 on foreign IDs
- Generic login error
- Auth rate limit (HTTP 429)
- Production refusal of the default JWT secret
- API security headers and frontend CSP
- CORS allowlist; no cookie credentials
- Non-root backend container
- ORM parameterization
- `.env` excluded from Git
- nginx proxies only `/api/`

### 25.2 STRIDE summary

| Threat | Example | Control |
|--------|---------|---------|
| Spoofing | Stolen password or forged JWT | bcrypt, signed JWT, production secret check |
| Tampering | Edit another user’s assessment | Owner filter, 404 |
| Repudiation | Deny a checklist change | DB persistence; no formal audit log |
| Information disclosure | Cross-tenant reads, stack traces | Isolation, generic errors, headers |
| Denial of service | Login brute force | In-memory rate limit |
| Elevation of privilege | Call GDPR routes without a token | 401 |

### 25.3 Personal data

Processed data: name, email, organization, and the operational profile the user enters. Purpose: authenticate and generate the assessment. Retention: until the account and assessments are removed; there is no automatic deletion. Demo captures use fictitious data.

### 25.4 Risks and limitations

| Risk / limitation | Impact | Mitigation path |
|-------------------|--------|-----------------|
| XSS stealing JWT | Account compromise | CSP; later httpOnly cookies |
| Public API 502 | No internet demo of the full flow | Fix Railway API; local demo meanwhile |
| Residual dependency CVEs | Known library issues | PyJWT + FastAPI upgrade |
| Metadata-only evidence | Weaker audit proof | File upload later |
| English catalog | Spanish operators see English control titles | Backend i18n |
| SQLite vs Postgres | Environment drift | Single DB + migrations |
| No audit log | Harder repudiation analysis | Append-only change log |
| Documented demo password | Acceptable for coursework only | Disable seed in real production |

### 25.5 Legal disclaimer

RegCheck output is informational. Organizations should validate controls with qualified legal and DPO review before claiming regulatory compliance.

---

## 26. Glossary

| Term | Definition |
|------|------------|
| **GDPR** | EU General Data Protection Regulation |
| **RoPA** | Record of Processing Activities |
| **DSR** | Data Subject Request |
| **DPIA** | Data Protection Impact Assessment |
| **GRC** | Governance, risk, and compliance workspace style used in the Practice 3 UI |
| **Assessment** | Persisted snapshot of a checklist run |
| **Catalog** | Seeded rules and template checklist items |
| **Follow-up** | Extra profile question driven by operational context |
| **Tenant** | Organization boundary |
| **JWT** | JSON Web Token for API authentication |
| **Practice 3** | Course assignment: turn the Practice 1 prototype into a demonstrable product |

---

## 27. Conclusion

Practice 3 turns the May 2026 RegCheck MVP into a product that can be installed, exercised requirement by requirement, and documented with evidence. The core architecture is unchanged: split repos, FastAPI, React, deterministic rules, and assessment snapshots. What changed is completeness.

The delivery now includes persisted follow-ups, native PDF, a compliance score, hidden unfinished ISO scope, a documented install path, automated API tests, and a tighter security baseline. The UI is a GRC workspace rather than an MVP playground. The May report remains the historical record of Practice 1; this report is the Practice 3 system description.

Two gaps remain outside the code freeze of 22-12-2026: the mandatory demo video, and a healthy public API. Until the API responds, evaluators should run the tagged repositories locally or with `make up-fullstack` and use the documented demo account.

---

*Report version: 22-12-2026. Maintained in `regcheck/docs/obsidian/practice-3/`. Covers both `regcheck` and `regcheck-backend`. Companion to `docs/obsidian/PROJECT-REPORT.md` (22-05-2026).*
