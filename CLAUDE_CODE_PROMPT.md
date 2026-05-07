# Claude Code — CWLnext Build Prompt (Next.js + FastAPI + Postgres)

Paste this entire prompt into Claude Code at the start of the session, with the `design_handoff_cwlnext/` folder open and `screenshots/` populated.

---

## Role and goal

You are a senior full-stack engineer. Build a **production three-tier app — Next.js 14 frontend, FastAPI middleware, PostgreSQL backend — that is visually and behaviourally identical to the HTML prototype in `design_handoff_cwlnext/CreditWatchlist.html`**. The prototype is the source of truth. If something contradicts this prompt, the prototype wins — ask before deviating.

This is **not** a redesign. Do not change colours, fonts, layouts, copy, or icons. Pixel parity is the bar.

## Inputs

1. `design_handoff_cwlnext/CLAUDE.md` — full spec (stack, schema, routes, RBAC, status machine, escalation engine, DoD).
2. `design_handoff_cwlnext/ADDENDUM_01_NEW_CASE.md` — binding spec for the New Case wizard + draft workspace (Phase 3.5). **Closes a gap from the previous build.**
3. `design_handoff_cwlnext/ADDENDUM_02_MONTHLY_AND_CRO.md` — fixes Monthly Review (`Start review` + bulk selection) and rebuilds CRO Escalations. **Phase 4.1.**
4. `design_handoff_cwlnext/ADDENDUM_03_MI_REPORTING.md` — rebuilds the empty MI & Reporting page (Trends / Data Quality / Parameters tabs). **Phase 4.2.**
5. `design_handoff_cwlnext/ADDENDUM_04_CRO_ESCALATIONS.md` — **supersedes Addendum 02 Part B for CRO Escalations.** Final, complete spec to fix the still-empty page. **Phase 4.1B.**
4. `design_handoff_cwlnext/CreditWatchlist.html` + `src/*.jsx` — UI source of truth.
5. `design_handoff_cwlnext/screenshots/01-dashboard.png` … `08-administration.png` plus `new-case-draft.png` — visual ground truth.

Read all five before writing code.

## Stack — non-negotiable

**Frontend (`web/`)** — Next.js 14 App Router, TypeScript strict, Tailwind, shadcn/ui, React Hook Form + Zod, TanStack Query, Zustand, NextAuth (issues JWT), `openapi-fetch` against the FastAPI OpenAPI schema, Recharts, lucide-react, Vitest + Playwright.

**Middleware (`api/`)** — Python 3.12, FastAPI, SQLAlchemy 2 async, Pydantic v2, Alembic, JWT (RS256, JWKS verify), APScheduler + Redis-backed RQ, pytest + Testcontainers, uvicorn behind gunicorn in prod.

**Backend (`db/`)** — PostgreSQL 16, asyncpg driver, Alembic migrations under `api/alembic`, seed in `api/scripts/seed.py` translated from `src/data.jsx` keeping IDs identical.

Repo layout, env file, and `docker-compose.yml` per `CLAUDE.md`.

## How to work — phase gates

Ship a working preview at the end of each phase before moving on.

### Phase 0 — Bootstrap
- Repo skeleton: `web/`, `api/`, `db/`, `docker-compose.yml`, `.env.example`.
- `docker compose up -d` brings up postgres + redis.
- `api/` boots with `/health`. `web/` boots with an empty layout.

### Phase 1 — Tokens + shell
- Port every CSS variable from `:root` and `[data-theme="dark"]` in `CreditWatchlist.html` into `web/tailwind.config.ts` and `web/styles/globals.css`. **Copy `oklch(...)` and hex values exactly.**
- Build the shell: 240px dark side nav + sticky topbar + page area, matching `src/app.jsx`. Brand mark, section headers, nav items with badges (`.hot` red variant), foot user card, search with ⌘K kbd, bell, theme toggle.
- Implement `<StatusPill>`, `<FlagChip>`, `<Spark>`, `<BarChart>`, `<Donut>` from `src/icons.jsx`.

### Phase 2 — Domain + API
- Translate the SQLAlchemy models and Pydantic schemas from `CLAUDE.md`.
- Run `alembic init` then generate the initial migration.
- Build all routers under `/api/v1` per the API surface in `CLAUDE.md`. RBAC via `require_roles(...)` dependency. Single `audit.py` writer for `AuditEntry`.
- Seed from `api/scripts/seed.py` — translate `HIERARCHY`, the 10 curated `CASES`, the synthesized cases up to ~200 total, the 200 `USERS`, monthly-review history, and the escalation attachments. **Keep IDs identical** (`WL-2026-0118`, `CP-1042`, `FAC-NW-001`).
- Expose OpenAPI; `web/` runs `pnpm gen:api` to generate `web/lib/api/types.ts` via `openapi-typescript`.

### Phase 3 — Read-only screens
Pixel-match each screen against its screenshot:
1. Dashboard (`src/dashboard.jsx`)
2. Case List — gallery + table, filters, grouping, pagination (`src/case-list.jsx`)
3. Case detail — Overview / Scope / Reviews / Audit tabs (`src/case-view.jsx`)
4. MI & Reporting (`src/mi-admin.jsx`)
5. Administration (same file)

### Phase 3.5 — New Case wizard + Draft workspace ⚠ CRITICAL — previously skipped
**Read `ADDENDUM_01_NEW_CASE.md` end-to-end before starting.** It is the binding spec for this phase. Source of truth: `src/new-case.jsx` (wizard) and `src/case-view.jsx` (draft workspace), plus `screenshots/new-case-draft.png` for the post-wizard view.

Deliverables:
1. 3-step wizard at `/new` — Entity → Hierarchy scope → Initial details. Cascade vs. Specific at both group and CP levels, with per-CP facility drill-down on group/specific.
2. `POST /api/v1/cases` server-side scope validation, status `draft`, audit row.
3. Draft case workspace at `/cases/[id]/edit` matching the screenshot: header + 5-step status rail + scope strip + hierarchy panel + 6 tabs.
4. `Cancel` / `Save as draft` / `Submit for approval` actions. Submission gate enforced on both client and server.
5. Tests per the addendum (api unit, web component, Playwright e2e for both CP-cascade and Group-specific paths).

Ship a working preview of this phase before moving on. Match the screenshot at 1440px.

### Phase 4 — Remaining workflow screens
1. Review Queue with New/Update + Closure tabs (`src/review.jsx`)
2. Monthly Review queue (`src/monthly-review.jsx`)
3. **CRO Escalations** (`src/cro-review.jsx`) — User Story 7. Spend extra care here.

### Phase 4.1 — Monthly Review fixes + CRO Escalations rebuild ⚠ CRITICAL — defects from previous build
**Read `ADDENDUM_02_MONTHLY_AND_CRO.md` end-to-end before starting.** Three defects to close:

1. Monthly Review `Start review` button is dead — wire to `MonthlyReviewModal` per A1.
2. Monthly Review bulk selection + "No material update" attestation not wired — implement per A2.
3. CRO Escalations page is empty — rebuild every panel from `src/cro-review.jsx` per Part B.

Match `screenshots/05-monthly-reviews.png` and `screenshots/06-cro-escalations.png` at 1440px. Ship A and B as two separate PRs with tests.

### Phase 4.1B — CRO Escalations FINAL rebuild ⚠ STILL BROKEN
**The CRO Escalations page is still empty in the live build.** Read `ADDENDUM_04_CRO_ESCALATIONS.md` end-to-end (it supersedes Addendum 02 Part B). Run the §9 diagnostic checklist against the live build before coding. Ship as one PR with API + seed migration + UI + tests + screenshot diff vs `screenshots/06-cro-escalations.png`.

### Phase 4.2 — MI & Reporting rebuild ⚠ CRITICAL — empty page from previous build
**Read `ADDENDUM_03_MI_REPORTING.md` end-to-end before starting.** Rebuild the entire page per `src/mi-admin.jsx`'s `MIReporting` component: Trend & Development KPIs + 2×2 chart grid, Data Quality issues table with resolve action, Parameters (Global + per-division). Match `screenshots/07-mi-reporting.png` at 1440px. Ship as one PR with tests.

### Phase 5 — Engine + jobs + tests
- `api/app/jobs/escalation_engine.py` (nightly APScheduler) implementing the three predicates from `CLAUDE.md`. Idempotent.
- `api/app/jobs/monthly_review_sla.py`.
- Pytest covers status-machine transitions, escalation predicates, RBAC × every endpoint, audit-write coverage.
- Playwright covers the five end-to-end flows in `CLAUDE.md` § Testing requirements.

## Translation rules

**JSX → TSX** — every `.jsx` becomes one or more `.tsx` files per the file map in `CLAUDE.md`. Keep component names the same (`<EscalationTile>`, `<CRODirectionForm>`).

**Class names** — inline styles → Tailwind utilities. Prototype CSS classes (`.case-tile`, `.status-pill`, `.kpi-card`, `.section-title`, `.tree-row`, `.zone-badge`) preserved as `@apply` blocks in `globals.css` for grep-ability.

**Mock-only — DROP** — the Tweaks panel and `__edit_mode_*` postMessage protocol; the bulk synthesizers (`generateBulkCases`, `genUsers`); inline `window.__activeCase` (replace with route params + Zustand); the hardcoded `TODAY = 2026-04-26` (use server clock).

**Money / dates** — `fmtMoney` → `formatMoney(n)` in `web/lib/format.ts` (B/M/K). ISO `YYYY-MM-DD` at API boundary.

**Auth** — NextAuth issues JWT; `web/` attaches `Authorization: Bearer …`; FastAPI verifies with JWKS. CORS allows the Next.js origin only.

## Frontend ↔ API contract

1. `api/` exposes OpenAPI at `/api/v1/openapi.json`.
2. `web/` regenerates `lib/api/types.ts` via `pnpm gen:api` (CI step + pre-commit).
3. All HTTP calls go through `web/lib/api-client.ts` — typed by the generated schema. **No untyped `fetch` anywhere.**
4. Errors use the shape `{ "error": { "code": "...", "message": "...", "details": {} } }`. Map to toasts and form errors.

## Fidelity checklist (run before submitting each phase)

- [ ] Open the matching screenshot alongside your build at 1440px — they should be indistinguishable.
- [ ] Light **and** dark themes both render. Toggle via OS preference.
- [ ] Every chip, status pill, flag dot, and zone badge uses the exact token from the prototype.
- [ ] All numeric / identifier text in JetBrains Mono with `font-feature-settings: "tnum"`.
- [ ] No emoji, no gradient backgrounds, no rounded "AI" cards I didn't ask for.
- [ ] No new copy. Reuse the strings in the prototype verbatim.
- [ ] Server-side RBAC re-checked on every mutation, even where the UI hides the affordance.
- [ ] Every mutating endpoint writes an `AuditEntry`.

## When unsure — STOP and ask

Specifically before:
- Adding a screen, tab, or section that isn't in the prototype.
- Renaming a status, flag, or escalation trigger.
- Choosing a different chart library.
- Restructuring the URL scheme.
- Splitting tables differently from the schema in `CLAUDE.md`.

## First action

1. Read `design_handoff_cwlnext/CLAUDE.md` end-to-end.
2. Open every `src/*.jsx` and the screenshots.
3. Summarize back to me, in 8–12 bullets: the architecture, the major screens, the status machine, the escalation engine, and the open questions you have. **Do not start coding until I confirm your summary.**
