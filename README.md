# RegCheck

GDPR compliance checklist application. This repository contains the React + Vite frontend. The API lives in [regcheck-backend](https://github.com/danielfdez17/regcheck-backend).

Public deployment:

- App: https://regcheck-production.up.railway.app/
- API: https://regcheck-backend-production.up.railway.app/

A person outside the project should be able to start the product from this README without extra help.

## What the product does

1. Register or sign in.
2. Describe the company context.
3. Generate a prioritized GDPR checklist with recommended controls.
4. Track status, attach evidence metadata, and export HTML, CSV, Markdown, or PDF.

## Prerequisites

- Git
- Docker Engine + Docker Compose plugin **or** Node.js 22 + pnpm 11 and Python 3.12
- The backend repository cloned next to this one:

```bash
git clone https://github.com/danielfdez17/regcheck.git
git clone https://github.com/danielfdez17/regcheck-backend.git
```

Expected layout:

```text
parent/
  regcheck/
  regcheck-backend/
```

## Fastest start: full stack with Docker

From this repository:

```bash
cp .env.example .env
make up-fullstack
```

Then open:

- UI: http://localhost:3001
- API docs: http://localhost:8000/api/docs

Demo account (seeded automatically):

- Email: `demo@example.com`
- Password: `DemoRegCheck1!`

Stop the stack with:

```bash
docker compose -f docker-compose.fullstack.yml down
```

## Local development (two terminals)

Backend:

```bash
cd ../regcheck-backend
cp .env.example .env
make install
make dev
```

Frontend:

```bash
cp .env.example .env
make install
make dev
```

Open http://localhost:3001. The browser calls the API at `VITE_API_BASE_URL` (`http://localhost:8000`).

## Other run modes

| Command | Result |
|---------|--------|
| `make preview` | Production frontend build; API must already be on port 8000 |
| `make up` | Frontend nginx container only; API must already be on port 8000 |
| `make ci` | Typecheck, lint, and production build |
| `make audit` | Production dependency audit |

On Railway, deploy the current `main` branch. Older May commits can miss `frontend/src/lib/api-base-url.ts` because `lib/` was previously gitignored.

## Basic usage

1. Sign in with the demo account or create a new one. Passwords need 12+ characters with upper, lower, digit, and symbol.
2. Create an assessment and fill company type, departments, service, cloud/VPN/building toggles, and the follow-up questions that appear.
3. Save the assessment, mark checklist items, and add evidence URLs or notes.
4. Export CSV, Markdown, or PDF from a saved assessment. HTML export works on the live preview and can be printed to PDF.

## Project structure

```text
frontend/                 React SPA
docs/obsidian/            Knowledge base and Practice 3 working docs
docker-compose.yml        Frontend container only
docker-compose.fullstack.yml
                          Frontend + backend + Postgres
```

## Tests

Frontend CI currently runs typecheck, lint, and build. Backend automated tests live in `regcheck-backend` and are executed with `make test`.

## License

MIT. See [LICENSE](LICENSE).
