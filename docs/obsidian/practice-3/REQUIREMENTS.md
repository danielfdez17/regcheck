# Practice 3 — reconstructed Practice 1 requirements

**Date:** 22-12-2026  
**Baseline sources:** Practice 1 brief, `PROJECT-REPORT.md` (22-05-2026), current code, local smoke tests on 19-12-2026, Railway and GitHub check on 22-12-2026.  
**Teacher feedback available:** final grade 8/10. No written comments.

If the original Practice 1 memory surfaces with different wording, replace this list and keep the IDs stable in the memory.

## Numbered requirements

| ID | Description | Source |
|----|-------------|--------|
| RF-01 | Web dashboard with visual assessment metrics | Practice 1 §5.01; MVP dashboard |
| RF-02 | Register and log in with email and password | Implemented product; needed for persisted history |
| RF-03 | Capture company context: type, departments, service, frameworks, cloud, buildings, VPN | `00-index.md` Submit 1 |
| RF-04 | Recommend applicable GDPR rules from that context | MVP rule engine |
| RF-05 | Generate a prioritized checklist with concrete actions and evidence prompts | `00-index.md` outputs |
| RF-06 | Dynamic follow-up questions from operational context | `00-index.md`; playground follow-ups |
| RF-07 | Save, reopen, list, and update assessments owned by the current user | Assessment history |
| RF-08 | Track checklist status (`pending` / `in_progress` / `done`) | MVP status lifecycle |
| RF-09 | Store evidence metadata (label, URL, notes) | Evidence repository MVP |
| RF-10 | Export reports in CSV, Markdown, and PDF or a justified equivalent | MVP export PDF/CSV/Markdown |
| RNF-01 | Install from README on a clean machine or with containers | Practice 3 functional definition |
| RNF-02 | GitHub history, README, `.env.example`, license, `.gitignore` | Practice 1 §5.02; Practice 3 repo |
| RNF-03 | Accessible deployment (Practice 1 asked for Hetzner; Railway was used) | Practice 1 §5.03 |
| RNF-04 | Auth, tenant isolation, input validation, secret handling | Practice 3 security section |
| RNF-05 | Bilingual UI (EN/ES) | Implemented product improvement |
| RNF-06 | Dockerized run path | Practice 1 valued containers |
| RNF-07 | Professional documentation | Practice 1 §5.04; Practice 3 memory |
| RNF-08 | Practice 2 roadmap (historical Practice 1 deliverable) | Practice 1 §5.05 |

## Classification after 19-12-2026 implementation

| ID | Status | Evidence / remaining gap |
|----|--------|--------------------------|
| RF-01 | Cumplido | Dashboard shows persisted metrics, score, and history |
| RF-02 | Cumplido | Signup/login/JWT verified; demo account seeded |
| RF-03 | Cumplido | Profile fields accepted; ISO 27001 hidden from the selector |
| RF-04 | Cumplido | SOC + cloud + development produced matching recommendations |
| RF-05 | Cumplido | Checklist items include priority, concrete action, evidence request |
| RF-06 | Cumplido | Follow-up answers persist as dedicated profile fields and reappear on reopen |
| RF-07 | Cumplido | Create, list, get, patch, ownership 404 verified |
| RF-08 | Cumplido | Status patch to `done` verified in UI and API |
| RF-09 | Cumplido | Evidence metadata persisted on the checklist item |
| RF-10 | Cumplido | CSV, Markdown, native PDF, and HTML print-to-PDF |
| RNF-01 | Cumplido | Dual-repo README, `.env.example`, full-stack Compose, demo credentials |
| RNF-02 | Cumplido | Repos, license, `.gitignore`, `.env.example`, rewritten READMEs. Tag `v1.0-practica3` published on both repos |
| RNF-03 | Modificado | Hetzner was not completed. Practice 3 allows local/Docker demo. On 22-12-2026 the Railway frontend returned 200 and the public API returned 502 |
| RNF-04 | Cumplido | bcrypt, JWT, isolation, validation, rate limit, production secret check, headers. Residual dependency CVEs documented |
| RNF-05 | Cumplido | EN/ES UI verified |
| RNF-06 | Cumplido | Per-repo Compose plus `docker-compose.fullstack.yml` |
| RNF-07 | Parcial | Practice 3 memory and project report updated on 22-12-2026; campus submission remains. The demonstration video is omitted from this recovery |
| RNF-08 | Cumplido | Roadmap documented in `PROJECT-REPORT.md` §24 |

## Justified modifications

- **RF-03 / RF-04:** Practice 1 knowledge base listed ISO/IEC 27001 as a selectable framework. The May 2026 report already marked it for hiding. Practice 3 hides the ISO 27001 rule and keeps GDPR as the only framework option because the catalog has no complete ISO control set.
- **RNF-03:** Practice 1 asked for Hetzner. Railway is the public host. On 22-12-2026 the frontend URL responded and the API URL returned 502. Practice 3 accepts a local or container demo; the memory states this explicitly and lists the deployed URLs.
- **RF-10:** Native PDF is now generated with fpdf2. HTML print-to-PDF remains available as a secondary path.
