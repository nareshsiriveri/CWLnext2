# Handoff: CWLnext — Credit Watchlist (Next.js + FastAPI + Postgres)

This bundle is the **design reference** for CWLnext, an internal Credit Watchlist workflow app for a corporate / commercial bank. The HTML files here are **prototypes that show the intended look, structure, and behavior** — they are not production code. Recreate them in a **three-tier stack: Next.js 14 frontend, FastAPI middleware, PostgreSQL backend.**

The full build spec is in **`CLAUDE.md`**. The exact prompt to paste into Claude Code is in **`CLAUDE_CODE_PROMPT.md`**.

---

## Architecture

```
Next.js 14 (web/)  ──HTTPS+JWT──►  FastAPI (api/)  ──SQL──►  PostgreSQL 16 (db/)
TypeScript strict                  Python 3.12                Alembic migrations
Tailwind, shadcn/ui                SQLAlchemy 2 async         asyncpg driver
NextAuth (issues JWT)              Pydantic v2                seeded from src/data.jsx
TanStack Query, Zustand            APScheduler jobs
openapi-fetch (typed client)       OpenAPI → web client
```

The frontend never touches the DB. All business rules, the status machine, RBAC, the escalation engine, and the audit trail live in `api/`.

## Fidelity

**High-fidelity.** Final colors, spacing, typography, and interactions are settled. Reproduce pixel-faithfully against the screenshots.

## What's in this bundle

| File | Purpose |
|---|---|
| `CLAUDE_CODE_PROMPT.md` | **Paste this verbatim into Claude Code as the first message.** |
| `CLAUDE.md` | Full build spec — three-tier architecture, schema, FastAPI routes, RBAC, status machine, escalation engine, DoD |
| `ADDENDUM_01_NEW_CASE.md` | **New Case wizard + draft workspace spec (Phase 3.5).** Closes a gap from the previous build. |
| `ADDENDUM_02_MONTHLY_AND_CRO.md` | **Monthly Review fixes + CRO Escalations rebuild (Phase 4.1).** Closes three defects from the previous build. |
| `ADDENDUM_03_MI_REPORTING.md` | **MI & Reporting page rebuild (Phase 4.2).** Closes the empty-page defect. |
| `ADDENDUM_04_CRO_ESCALATIONS.md` | **CRO Escalations final rebuild (Phase 4.1B).** Supersedes Addendum 02 Part B. Single, complete spec for the still-empty page. |
| `README.md` | This file |
| `CreditWatchlist.html` | Entry HTML — design tokens, fonts, shell |
| `src/app.jsx` | App shell, side nav, topbar, router |
| `src/dashboard.jsx` | Role-aware dashboard |
| `src/case-list.jsx` | Case list (gallery + table) |
| `src/case-view.jsx` | Case detail surface |
| `src/new-case.jsx` | New-case wizard |
| `src/review.jsx` | Approver queue |
| `src/monthly-review.jsx` | Monthly review queue |
| `src/cro-review.jsx` | **CRO Escalations (User Story 7)** |
| `src/mi-admin.jsx` | MI / Reporting + Administration |
| `src/data.jsx` | Mock data — translate to `api/scripts/seed.py`, **keep IDs identical** |
| `src/icons.jsx` | Inline SVG icon set + chart primitives |
| `src/tweaks-panel.jsx` | Mock-only theming panel — **do not ship** |
| `screenshots/01..08-*.png` | Visual ground truth for every screen |
| `screenshots/new-case-draft.png` | Visual ground truth for the post-wizard draft case workspace |

## Running the prototype locally

There are three ways to run the project locally, in order of increasing realism:

1. **HTML mock only** — open the design prototype in a browser. No install, no backend.
2. **Quick start with SQLite** — run the real FastAPI + Next.js stack against a local SQLite file. No Docker required. Best for trying the app quickly.
3. **Full stack with PostgreSQL + Redis (via Docker)** — production-equivalent setup. Use this for any meaningful development work.

### 1. HTML mock only

Open `CreditWatchlist.html` directly in a browser to view the design mock. Nothing to install — every screen is rendered statically with seeded mock data inlined into the page.

---

## Quick start — run the app with SQLite (no Docker required)

This path runs the full Next.js + FastAPI application but swaps PostgreSQL for an embedded **SQLite** file. There is no Docker, no Redis, no database server to install — the entire backend lives in a single `api/cwlnext.db` file. Background jobs that need Redis (the escalation engine, monthly-review SLA reminders) will not run, but every interactive workflow (cases, reviews, CRO direction logging, RBAC, audit log) works end-to-end.

This is the fastest way to get the app running on your machine — typical setup time is under five minutes once Node and Python are installed.

### Prerequisites (lighter than the full stack)

| Tool | Version | Purpose |
|---|---|---|
| **Node.js** | ≥ 20 LTS | Runs the Next.js dev server. Install from <https://nodejs.org>. |
| **pnpm** | ≥ 9 | Package manager for `web/`. `npm install -g pnpm`. (`npm` works as a fallback.) |
| **Python** | 3.12.x | Required by FastAPI. Install from <https://www.python.org/downloads/>. |
| **uv** | latest | Python package runner. `pip install uv`. (`pip` works as a fallback.) |
| **Git** | 2.40+ | To clone the repo. |

You do **not** need Docker Desktop, PostgreSQL, or Redis for this path.

### Step 1 — clone the repo and configure env for SQLite

```powershell
git clone https://github.com/nareshsiriveri/CWLnext2.git
cd CWLnext2
copy .env.example .env
```

Open `.env` in your editor. The committed defaults point to PostgreSQL. To use SQLite instead, do **one** of the following:

- **Easiest** — comment out the `DATABASE_URL` line entirely. With no value set, the API auto-defaults to a SQLite file at `api/cwlnext.db` (this is wired up in `api/app/config.py`).
- **Explicit** — set the line to:
  ```
  DATABASE_URL=sqlite+aiosqlite:///./cwlnext.db
  ```

You can also comment out `REDIS_URL` if you do not plan to run background jobs.

The other variables (`API_PORT`, `API_CORS_ORIGINS`, `SECRET_KEY`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_API_URL`) are still required — leave their default values as-is.

### Step 2 — install backend dependencies, migrate, seed, run

In a terminal at the repo root:

```powershell
cd api

# install Python deps (creates a .venv inside api/)
uv sync

# create the SQLite schema by running every Alembic migration
uv run alembic upgrade head

# load seed data (users, groups, counterparties, sample cases)
uv run python scripts/seed.py

# start FastAPI on http://localhost:8000
uv run uvicorn app.main:app --reload --port 8000
```

After `alembic upgrade head` you will see a new file `api/cwlnext.db` (plus `cwlnext.db-shm` and `cwlnext.db-wal` for write-ahead logging — these are normal SQLite companion files). All three are git-ignored.

**Verify the API is healthy:**
- <http://localhost:8000/health> → returns a status JSON.
- <http://localhost:8000/docs> → interactive Swagger UI; try `GET /api/v1/users` to confirm seed data loaded.

Leave this terminal running.

<details>
<summary><strong>Fallback: install with plain <code>pip</code> instead of <code>uv</code></strong></summary>

```powershell
cd api
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -e .
alembic upgrade head
python scripts/seed.py
uvicorn app.main:app --reload --port 8000
```
</details>

### Step 3 — install frontend dependencies and run

In a **second terminal** at the repo root:

```powershell
cd web

# install Node deps
pnpm install

# generate the typed API client from the running FastAPI's OpenAPI schema
pnpm gen:api

# start Next.js on http://localhost:3000
pnpm dev
```

Open <http://localhost:3000> — the dashboard should load with seeded data fetched from the API.

<details>
<summary><strong>Fallback: install with plain <code>npm</code> instead of <code>pnpm</code></strong></summary>

```powershell
cd web
npm install
npm run gen:api
npm run dev
```
</details>

### Inspecting and resetting the SQLite database

The database is just a file at `api/cwlnext.db`. You can inspect it with any SQLite client:

```powershell
# using the Python REPL
cd api
uv run python -c "import sqlite3; c = sqlite3.connect('cwlnext.db'); print([r[0] for r in c.execute('SELECT name FROM sqlite_master WHERE type=\"table\"')])"
```

Or open it in **DB Browser for SQLite** (<https://sqlitebrowser.org>) for a GUI.

To reset the database from scratch:

```powershell
cd api
del cwlnext.db cwlnext.db-shm cwlnext.db-wal
uv run alembic upgrade head
uv run python scripts/seed.py
```

### When to graduate to the full stack

Switch to the PostgreSQL + Docker setup below if you need any of the following:

- Background jobs (the escalation engine cron, monthly-review SLA reminders) — these need Redis.
- PostgreSQL-specific features (`JSONB` operators, `ARRAY` columns, `pg_trgm` search). Most of the schema works on SQLite via SQLAlchemy's compatibility layer, but anything Postgres-specific in custom queries will not.
- Realistic concurrency, multi-connection performance, or deployment parity testing.
- Any work on the `db/init/` scripts (extensions like `pgcrypto`, `uuid-ossp`).

For everyday UI work, RBAC checks, and workflow exploration, SQLite is sufficient.

---

## Local development — full stack

CWLnext is a three-tier application. To run it end-to-end on your machine you need every layer running at the same time:

1. **Database tier** — PostgreSQL 16 (the system of record) and Redis 7 (used by the escalation-engine job queue). Both run inside Docker so you do not need to install them on your host.
2. **Middleware tier** — the FastAPI service in `api/`. It owns all business logic, the status machine, RBAC, the escalation engine, the audit log, and the OpenAPI schema that the frontend consumes.
3. **Presentation tier** — the Next.js 14 application in `web/`. It is a pure UI layer; it talks to FastAPI over HTTP and never touches the database directly.

The order matters: **infrastructure first → API second → web last**, because the API needs the database to start and the web app needs the API's OpenAPI schema to generate its typed HTTP client.

### Prerequisites

Install the following on your machine before you do anything else. The version numbers below are the ones the project is built against — older versions may work but are not tested.

| Tool | Version | Why it is needed | How to install on Windows |
|---|---|---|---|
| **Node.js** | ≥ 20 LTS | Runs the Next.js dev server, build pipeline, and any frontend tooling (TypeScript, Tailwind, ESLint). | Download the LTS installer from <https://nodejs.org> or run `winget install OpenJS.NodeJS.LTS`. Confirm with `node --version`. |
| **pnpm** | ≥ 9 | Package manager used by `web/`. Faster and more disk-efficient than `npm`, and it is what the project's lockfile-free workflow expects. | After Node is installed, run `npm install -g pnpm`. Confirm with `pnpm --version`. If you cannot or do not want to install pnpm, see the npm fallback inside Step 4. |
| **Python** | 3.12.x | Required by the FastAPI service (`api/pyproject.toml` declares `requires-python = ">=3.12"`). 3.11 and earlier will not resolve dependencies. | Download from <https://www.python.org/downloads/> and tick "Add python.exe to PATH" during install. Confirm with `python --version`. |
| **uv** | latest | Modern Python package manager and runner. It reads `pyproject.toml`, creates a `.venv` for you, and runs commands inside it. Significantly faster than `pip`. | `pip install uv` (or `pipx install uv` if you use pipx). Confirm with `uv --version`. A `pip`-only fallback is provided in Step 3. |
| **Docker Desktop** | latest | Runs Postgres and Redis containers via `docker-compose.yml` so you don't have to install or configure them locally. | Download from <https://www.docker.com/products/docker-desktop/>. Start it after install — the whale icon must be running before any `docker compose` command will work. Confirm with `docker --version` and `docker compose version`. |
| **Git** | 2.40+ | Cloning the repo and committing changes. | `winget install Git.Git`, or download from <https://git-scm.com>. Confirm with `git --version`. |

If any of the `--version` checks fails, fix that before continuing. A missing prerequisite is the single most common cause of failures further down.

### 1. Clone the repository and configure environment variables

Clone the repo, switch into it, and create a local `.env` file by copying the committed example. The `.env` file is git-ignored — it stays on your machine and is the single source of truth for connection strings, ports, and secrets used by both the API and the web app.

```powershell
git clone https://github.com/nareshsiriveri/CWLnext2.git
cd CWLnext2
copy .env.example .env
```

Open `.env` in your editor and review the values. For local development the **defaults work as-is** — you do not need to change anything to get the stack running. The variables fall into four groups:

- **PostgreSQL** (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`) — credentials and connection string used by both the docker container and the FastAPI service. The connection string uses the `postgresql+asyncpg` driver because SQLAlchemy is configured for async.
- **Redis** (`REDIS_URL`) — used by the background job queue (escalation engine, monthly-review SLA reminder).
- **FastAPI** (`API_PORT`, `API_CORS_ORIGINS`, `SECRET_KEY`) — the port the API listens on, the origins it accepts CORS requests from (the Next.js URL), and the JWT signing secret. **Change `SECRET_KEY` and `NEXTAUTH_SECRET` before deploying anywhere outside your laptop.**
- **NextAuth + frontend** (`NEXTAUTH_URL`, `NEXTAUTH_SECRET`, `NEXT_PUBLIC_API_URL`) — used by the Next.js app at build/runtime. `NEXT_PUBLIC_API_URL` is the URL the browser will hit when calling the API; anything prefixed with `NEXT_PUBLIC_` is inlined into the client bundle, so do not put secrets there.

### 2. Start the database tier (Postgres + Redis)

From the repository root, bring up the data services in detached mode (`-d` so they keep running in the background while you work):

```powershell
docker compose up -d postgres redis
```

What this command does:

- Pulls the `postgres:16-alpine` and `redis:7-alpine` images from Docker Hub the first time you run it.
- Creates a named volume `pgdata` to persist Postgres data between restarts. (You will only lose data if you explicitly run `docker compose down -v`.)
- Mounts `./db/init/` into the Postgres container's `/docker-entrypoint-initdb.d`, so the SQL files in there (extensions like `pgcrypto`, `uuid-ossp`) execute the very first time the database is created.
- Maps Postgres to `localhost:5432` and Redis to `localhost:6379` on your host.
- Configures health checks so Docker knows when each service is actually accepting connections.

After ~5–15 seconds, verify both services are healthy:

```powershell
docker compose ps
```

Each row should show `Up (healthy)` in the **STATUS** column. If either is still `starting`, wait a few more seconds and run the command again. If one shows `Exited`, inspect the logs with `docker compose logs postgres` or `docker compose logs redis` — the most common cause is port `5432` or `6379` already being in use by a local install. See **Troubleshooting** below.

You can also confirm Postgres is reachable directly:

```powershell
docker compose exec postgres psql -U cwlnext -d cwlnext -c "select version();"
```

### 3. Backend — install and run the FastAPI service (`api/`)

The backend is a Python 3.12 service using FastAPI, SQLAlchemy 2 (async), Pydantic v2, Alembic for migrations, APScheduler for cron jobs, and RQ + Redis for the async job queue. All dependencies are declared in `api/pyproject.toml`.

Open a new terminal at the repo root and switch into the `api/` directory:

```powershell
cd api
```

#### 3a. Install Python dependencies

```powershell
uv sync
```

`uv sync` reads `pyproject.toml`, resolves every dependency (including the dev extras like `pytest`, `ruff`, and `testcontainers`), creates a `.venv/` directory inside `api/`, and installs everything into it. It is idempotent — re-running it after a `git pull` will install only the deltas. The first run takes 30–60 seconds; subsequent runs are nearly instant.

If you do not have `uv`, see the **pip fallback** at the bottom of this step.

#### 3b. Create the database schema with Alembic

```powershell
uv run alembic upgrade head
```

`uv run` executes the command inside the project's virtual environment (you do not need to manually activate it). `alembic upgrade head` reads every migration in `api/alembic/versions/` and applies it in order, advancing the database to the latest revision. The first run creates every table; subsequent runs apply only new migrations.

If this command fails with `connection refused` or similar, Postgres is not actually up yet — go back to Step 2 and confirm the health check is green.

#### 3c. Load the seed data

```powershell
uv run python scripts/seed.py
```

This populates the database with the same users, groups, counterparties, facilities, and sample cases used by the design mocks (`src/data.jsx`). The IDs are kept identical to the mocks so screenshots and URLs line up. You can re-run the seed script at any time — it is idempotent and will upsert rather than duplicate.

#### 3d. Start the development server

```powershell
uv run uvicorn app.main:app --reload --port 8000
```

What this does:

- `uvicorn` is the ASGI server that runs FastAPI.
- `app.main:app` points to the `app` instance inside `api/app/main.py`.
- `--reload` enables hot reload — uvicorn watches `api/` for `.py` changes and restarts automatically.
- `--port 8000` matches `API_PORT` in `.env` and the `NEXT_PUBLIC_API_URL` the frontend expects.

Leave this terminal running. The API is now serving on `http://localhost:8000`.

**Verify the API is healthy by opening these URLs in your browser:**

- <http://localhost:8000/health> → should return a JSON `{ "status": "ok" }` (or similar).
- <http://localhost:8000/docs> → FastAPI's interactive Swagger UI. You should see all the endpoints under `/api/v1/*` (cases, reviews, escalations, users, reference, health). Try `GET /api/v1/users` to confirm seed data loaded.
- <http://localhost:8000/api/v1/openapi.json> → the raw OpenAPI 3 schema. The frontend consumes this in the next step to generate its typed HTTP client.

<details>
<summary><strong>Fallback: install with plain <code>pip</code> instead of <code>uv</code></strong></summary>

If you cannot install `uv`, you can use the standard library `venv` plus `pip`:

```powershell
cd api

# create and activate a virtual environment
python -m venv .venv
.venv\Scripts\Activate.ps1

# install the project in editable mode along with its dependencies
pip install -e .

# from here, run commands directly (no `uv run` prefix needed because the venv is active)
alembic upgrade head
python scripts/seed.py
uvicorn app.main:app --reload --port 8000
```

Remember to re-activate the venv (`.venv\Scripts\Activate.ps1`) every time you open a new terminal in `api/`.
</details>

### 4. Frontend — install and run the Next.js application (`web/`)

The frontend is a Next.js 14 App Router application using TypeScript (strict), Tailwind CSS, shadcn/ui (Radix primitives), TanStack Query for server state, Zustand for client state, React Hook Form + Zod for forms, NextAuth for authentication, and `openapi-fetch` for a typed HTTP client.

**Leave the FastAPI terminal from Step 3 running** — the frontend setup needs the API to be live in order to generate its typed client. Open a third terminal at the repo root and switch into `web/`:

```powershell
cd web
```

#### 4a. Install Node dependencies

```powershell
pnpm install
```

This reads `web/package.json` and `web/pnpm-lock.yaml` (if present), creates a `node_modules/` directory inside `web/`, and installs every dependency including dev tooling (TypeScript compiler, Tailwind, PostCSS, OpenAPI codegen). The install uses pnpm's content-addressable store, so packages are hard-linked from a global cache and disk usage is minimal even with many projects.

The first install takes 60–120 seconds depending on network speed; subsequent installs after `git pull` are usually under 10 seconds.

#### 4b. Generate the typed API client

```powershell
pnpm gen:api
```

This runs the `gen:api` script defined in `package.json`:

```
openapi-typescript http://localhost:8000/api/v1/openapi.json -o lib/api/types.ts
```

It fetches the OpenAPI schema from the running FastAPI service and writes a fully typed TypeScript file at `web/lib/api/types.ts`. Every endpoint, request body, response shape, and enum becomes a TypeScript type. The HTTP client wrappers in `web/lib/api/` then use these types so calls are type-checked end-to-end.

**Run this command every time the API contract changes** (a new endpoint, a renamed field, a changed Pydantic schema). If you forget, the frontend will compile against stale types and break at runtime.

If this command fails with `ECONNREFUSED` or `fetch failed`, the FastAPI server in Step 3 is not actually running on port 8000. Confirm <http://localhost:8000/api/v1/openapi.json> opens in your browser before retrying.

#### 4c. Start the Next.js dev server

```powershell
pnpm dev
```

This runs `next dev`, which starts the Next.js development server with React Fast Refresh, hot module replacement, and on-demand compilation. The first request to any page will compile that route on the fly, so the initial load can take a few seconds. Subsequent navigations are near-instant.

Leave this terminal running. The frontend is now serving on `http://localhost:3000`.

**Verify the full stack is wired up correctly:**

1. Open <http://localhost:3000> in your browser. You should land on the dashboard.
2. The page should show real data (case counts, recent activity) loaded from the FastAPI service via the typed client.
3. Open the browser DevTools Network tab and reload — you should see XHR requests going to `http://localhost:8000/api/v1/*` with `200 OK` responses.
4. Navigate around (`/cases`, `/monthly`, `/cro`, `/dashboard`) — every page should load. If a page shows an empty state or error, check the FastAPI terminal for the matching request and any tracebacks.

<details>
<summary><strong>Fallback: install with plain <code>npm</code> instead of <code>pnpm</code></strong></summary>

If you cannot install `pnpm`, the same scripts work with `npm`:

```powershell
cd web
npm install
npm run gen:api
npm run dev
```

Note: `package-lock.json` and `pnpm-lock.yaml` should not coexist — pick one tool and stick with it. The committed lockfile reflects whichever the project standardized on.
</details>

### 5. Day-to-day workflow

After the one-time install above, your normal cycle is much shorter. You need three terminals — one per tier.

```powershell
# Terminal 1 — infrastructure (Postgres + Redis)
# Run once at the start of your session; leave running.
docker compose up -d postgres redis

# Terminal 2 — backend (FastAPI)
# Hot-reloads on code changes inside api/.
cd api
uv run uvicorn app.main:app --reload --port 8000

# Terminal 3 — frontend (Next.js)
# Hot-reloads on code changes inside web/.
cd web
pnpm dev
```

**To stop the stack:**
- Press `Ctrl+C` in terminals 2 and 3 to shut down the API and web dev servers cleanly.
- Run `docker compose down` to stop the Postgres and Redis containers (your database data is preserved).
- Run `docker compose down -v` if you want to **wipe the database volume too** — useful when you want a clean slate. After this you must re-run `alembic upgrade head` and `python scripts/seed.py`.

**When to re-run setup commands:**

| Situation | What to re-run |
|---|---|
| You pulled new code from `main` | `cd api && uv sync` (if `pyproject.toml` changed) and `cd web && pnpm install` (if `package.json` changed) |
| There are new database migrations | `cd api && uv run alembic upgrade head` |
| The API contract changed (new endpoints/fields) | `cd web && pnpm gen:api` (with API running) |
| You want a clean database | `docker compose down -v && docker compose up -d postgres redis`, then `alembic upgrade head` and `python scripts/seed.py` |
| Mysterious frontend build errors | `cd web && rm -rf .next node_modules && pnpm install` |

### Useful commands reference

| Task | Command | Notes |
|---|---|---|
| Run all backend tests | `cd api && uv run pytest` | Uses pytest + pytest-asyncio + Testcontainers (spins up an ephemeral Postgres for integration tests). |
| Run a single backend test file | `cd api && uv run pytest tests/test_case_service.py -v` | `-v` for verbose output. |
| Backend lint / format | `cd api && uv run ruff check . && uv run ruff format .` | Configured for `py312`, line length 120. |
| Run frontend type-check | `cd web && pnpm typecheck` | Equivalent to `tsc --noEmit`; catches type errors without emitting JS. |
| Run frontend lint | `cd web && pnpm lint` | Runs `next lint`. |
| Build frontend for production | `cd web && pnpm build` | Produces an optimized `.next/` build. Useful for verifying production builds work before deploying. |
| Start the production frontend | `cd web && pnpm start` | Serves the `.next/` build. Run after `pnpm build`. |
| Create a new Alembic migration | `cd api && uv run alembic revision --autogenerate -m "describe change"` | Compares current SQLAlchemy models against the database; generates a migration file. **Always review the generated SQL before applying.** |
| Apply pending migrations | `cd api && uv run alembic upgrade head` | Idempotent. |
| Roll back the last migration | `cd api && uv run alembic downgrade -1` | Use sparingly; downgrades are easy to get wrong. |
| Reset the database from scratch | `docker compose down -v; docker compose up -d postgres redis; cd api; uv run alembic upgrade head; uv run python scripts/seed.py` | Full reset — drops everything, recreates schema, reseeds. |
| Regenerate frontend API types | `cd web && pnpm gen:api` | Requires the API to be running on `:8000`. |
| View Postgres directly | `docker compose exec postgres psql -U cwlnext -d cwlnext` | Drops you into a `psql` shell. |
| Tail Docker logs | `docker compose logs -f postgres` (or `redis`) | `-f` follows live. |

### Troubleshooting

**`pnpm gen:api` fails with `ECONNREFUSED` / `fetch failed`**
The FastAPI server must be running on port `8000` before this command can fetch the OpenAPI schema. Open <http://localhost:8000/api/v1/openapi.json> in your browser to confirm — if it does not load, restart the API in Step 3d.

**Port 5432 is already in use**
You have a local PostgreSQL installation running (common on Windows if you ever installed Postgres directly). Either stop that service (`services.msc` → PostgreSQL → Stop) or change the port mapping in `docker-compose.yml` to something free like `15432:5432`, and update `DATABASE_URL` in `.env` to match (`...@localhost:15432/...`).

**Port 3000 or 8000 is already in use**
Some other dev server is running. Stop it, or pass an alternate port: `pnpm dev -- -p 3001` or `uvicorn app.main:app --port 8001`. Remember to update `NEXT_PUBLIC_API_URL` and `API_CORS_ORIGINS` accordingly if you change ports.

**`alembic upgrade head` fails with `connection refused`**
Postgres is not ready yet. Wait 5–10 more seconds after `docker compose up`, or check `docker compose logs postgres` for errors. If the container is unhealthy, the most likely cause is a port conflict — see above.

**Frontend pages load but show empty data or 500 errors**
Open the browser DevTools Network tab, find the failing `/api/v1/*` request, and look at the response body. Then check the FastAPI terminal for the matching request — there will usually be a Python traceback explaining what went wrong. The most common cause early on is forgetting to run `python scripts/seed.py`, leaving the database empty.

**Frontend shows CORS errors in the browser console**
The API rejects the origin the browser sent. Confirm `API_CORS_ORIGINS=http://localhost:3000` in `.env`, then **restart the API** (the value is read at startup). If you changed the frontend port, update this variable to match.

**`uv sync` complains about Python version**
The project requires 3.12. If `python --version` shows 3.11 or older, install 3.12 from <https://www.python.org/downloads/> and retry. You may need to point uv at the right Python: `uv sync --python 3.12`.

**Type errors after pulling new code**
The API contract probably changed. Run `cd web && pnpm gen:api` (with the updated API running) to refresh `lib/api/types.ts`, then re-run `pnpm typecheck`.

**Docker Desktop is not running**
Any `docker compose` command will fail with a daemon-not-found error. Start Docker Desktop from the Start menu and wait for the whale icon to stop animating before retrying.

## How to drive Claude Code

1. Open the entire `design_handoff_cwlnext/` folder in the Claude Code workspace.
2. Paste the contents of `CLAUDE_CODE_PROMPT.md` as the first message.
3. Claude will read the spec and screenshots, then summarize the app back to you. **Confirm the summary before letting it code.**
4. Drive phase by phase (Bootstrap → Tokens/Shell → Domain/API → Read-only screens → Workflow screens → Engine/Tests). Ask for a working preview at the end of each phase.
5. If anything deviates from the prototype, point at the screenshot.

## Highlights — User Story 7

- New `/cro` route gated to CRO / Head of Credit Risk / Risk Committee.
- Auto-escalation on three triggers: Material Risk Change · Severity Threshold · Prolonged Without Resolution.
- CRO logs one of six directions (Maintain · Tighten · Re-rate · Handover · Closure · Custom) with required justification.
- On submit: direction is persisted, audit entry written, escalation resolved — **case status is not mutated**, it returns to its normal workflow.

See `CLAUDE.md` → "Escalation Engine" and "Definition of Done for User Story 7".
