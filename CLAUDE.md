# CLAUDE.md — CWLnext (Credit Watchlist) Build Spec

> Three-tier app. Read this top-to-bottom before writing code. The HTML prototype in `CreditWatchlist.html` + `src/*.jsx` is the **source of truth** for UI. The screenshots in `screenshots/` are the visual bar.

## What this project is

**CWLnext** is an internal Credit Watchlist workflow app for a corporate / commercial bank. Risk officers open watchlist cases against counterparties, document mitigations, run monthly reviews, route cases through approval, and escalate heightened-risk cases to the CRO.

## Architecture — three tiers

```
┌──────────────────────────┐    HTTPS / JSON     ┌──────────────────────────┐    SQL    ┌──────────────────────┐
│  Next.js 14 (App Router) │ ─────────────────►  │  FastAPI (Python 3.12)   │ ────────► │  PostgreSQL 16       │
│  React 18 · TS strict    │  bearer JWT (NextAuth) │  SQLAlchemy 2 · Pydantic │           │  Alembic migrations  │
│  Tailwind · shadcn/ui    │ ◄──────────────────  │  RQ / APScheduler jobs   │ ◄──────── │                      │
└──────────────────────────┘                       └──────────────────────────┘           └──────────────────────┘
        web/                                              api/                                    db/
```

- **Frontend (`web/`)** owns presentation, navigation, optimistic UI, and form validation.
- **Middleware (`api/`)** owns business rules, status machine, RBAC enforcement, escalation engine, audit log, monthly-review SLA. Frontend never touches the DB.
- **Backend (`db/`)** is pure data. Schema lives in `api/alembic/`.

A repo of three top-level workspaces:

```
cwlnext/
├── web/                    # Next.js
├── api/                    # FastAPI
├── db/                     # SQL bootstrap, init scripts (volume mount)
├── docker-compose.yml      # local dev: web + api + postgres + redis
├── design_handoff_cwlnext/ # this folder — design references
└── README.md
```

## Stack — non-negotiable

### Frontend (`web/`)
| Concern | Choice |
|---|---|
| Framework | Next.js 14 App Router |
| Language | TypeScript strict |
| UI | React 18, Tailwind CSS, shadcn/ui (Radix), lucide-react |
| Forms | React Hook Form + Zod |
| Server state | TanStack Query |
| Client state | Zustand |
| Auth | NextAuth (Auth.js) — Azure AD / Okta SSO; issues JWT consumed by FastAPI |
| HTTP client | `openapi-fetch` against the OpenAPI schema FastAPI exposes |
| Charts | Recharts |
| Fonts | `next/font` for Inter + JetBrains Mono |
| Tests | Vitest + React Testing Library + Playwright |

### Middleware (`api/`)
| Concern | Choice |
|---|---|
| Runtime | Python 3.12 |
| Framework | FastAPI |
| ORM | SQLAlchemy 2 (async) |
| Validation | Pydantic v2 |
| Migrations | Alembic |
| Auth | JWT verification (RS256, JWKS from NextAuth/identity provider) |
| RBAC | Dependency-injected role guards |
| Background jobs | APScheduler (cron-style: escalation engine, monthly-review SLA) + Redis-backed RQ for async work |
| OpenAPI | Auto-generated, consumed by `web/` to type-generate the client |
| Tests | pytest + pytest-asyncio + httpx + Testcontainers (Postgres) |
| Server | uvicorn behind gunicorn workers in prod |

### Backend (`db/`)
| Concern | Choice |
|---|---|
| Engine | PostgreSQL 16 |
| Migrations | Alembic (lives in `api/alembic`) |
| Seed | `api/scripts/seed.py` — translated from `src/data.jsx` |
| Connection | `asyncpg` driver |
| Backups | `pg_dump` cron in prod; for dev a docker volume |

## Repository layout

```
web/
  app/
    layout.tsx
    (workspace)/
      dashboard/page.tsx
      cases/{page.tsx, [id]/page.tsx, [id]/edit/page.tsx}
      new/page.tsx
      review/page.tsx
      monthly/page.tsx
      cro/page.tsx              ← User Story 7
    (insights)/mi/page.tsx
    (settings)/admin/page.tsx
    api/auth/[...nextauth]/route.ts
  components/{shell, cases, review, monthly, cro, charts, primitives}/
  lib/{api-client.ts, auth.ts, format.ts}
  styles/globals.css
  tailwind.config.ts
  package.json

api/
  app/
    main.py                     # FastAPI app factory, CORS, JWT middleware
    deps.py                     # auth + db session deps
    routers/
      cases.py
      reviews.py                # monthly reviews
      escalations.py            # User Story 7
      users.py
      reference.py              # reasons, statuses, lookups
      health.py
    services/
      case_service.py           # status machine
      escalation_service.py     # auto-trigger predicates + direction logging
      review_service.py
      audit.py                  # write to AuditEntry on every mutation
      rbac.py
    models/                     # SQLAlchemy ORM
    schemas/                    # Pydantic
    jobs/
      escalation_engine.py      # nightly cron
      monthly_review_sla.py
  alembic/{env.py, versions/}
  scripts/seed.py
  tests/
  pyproject.toml
  Dockerfile

db/
  init/01-extensions.sql        # pgcrypto, uuid-ossp
  README.md

docker-compose.yml
.env.example
```

## Design tokens — port verbatim into Tailwind

From `CreditWatchlist.html` `:root`:

```css
--bg: #f5f1ea;          --bg-2: #ebe5d9;
--surface: #ffffff;     --surface-2: #faf7f1;
--line: #e2dccf;        --line-2: #cec6b3;
--ink: #1f2230;         --ink-2: #4d5266;   --ink-3: #7e8294;
--nav-bg: #161826;      --nav-bg-2: #1f2233;   --nav-line: #2a2e44;
--nav-ink: #c9cce0;     --nav-ink-2: #7c8099;
--accent:    oklch(0.52 0.13 270);
--accent-2:  oklch(0.95 0.03 270);
--accent-ink:oklch(0.42 0.13 270);
--ok:    oklch(0.62 0.14 145);   --ok-bg:    oklch(0.95 0.05 145);
--warn:  oklch(0.74 0.15 85);    --warn-bg:  oklch(0.95 0.07 85);   --warn-ink: oklch(0.46 0.13 70);
--high:  oklch(0.66 0.16 50);    --high-bg:  oklch(0.95 0.06 50);   --high-ink: oklch(0.48 0.14 50);
--severe:oklch(0.58 0.17 25);    --severe-bg:oklch(0.95 0.05 25);
```

Radii: 6 / 8 / 12 / 16. Fonts: Inter (UI), JetBrains Mono (numbers, IDs). Dark theme overrides under `[data-theme="dark"]` from the same file.

## Domain model

```
Group ─┬─ Counterparty ─┬─ Facility
       │                ├─ Facility
       └─ Counterparty …
```

A **Case** is opened against a Counterparty (or a Group with cascade). Scope is either `cascade=true` (all current + future facilities) or explicit `selected_facility_ids[]`.

### SQLAlchemy / Postgres tables (sketch)

```python
# api/app/models/case.py
class Group(Base):
    id: Mapped[str] = mapped_column(primary_key=True)            # GRP-NWH
    name: Mapped[str]
    domicile: Mapped[str]
    counterparties: Mapped[list["Counterparty"]] = relationship(back_populates="group")

class Counterparty(Base):
    id: Mapped[str] = mapped_column(primary_key=True)            # CP-1042
    name: Mapped[str]
    industry: Mapped[str]
    domicile: Mapped[str]
    lei: Mapped[str]
    division: Mapped[str]
    group_id: Mapped[str] = mapped_column(ForeignKey("group.id"))
    facilities: Mapped[list["Facility"]] = relationship(back_populates="counterparty")

class Facility(Base):
    id: Mapped[str] = mapped_column(primary_key=True)            # FAC-NW-001
    counterparty_id: Mapped[str] = mapped_column(ForeignKey("counterparty.id"))
    name: Mapped[str]; type: Mapped[str]; currency: Mapped[str]
    limit_amt: Mapped[int]; drawn: Mapped[int]
    collateral: Mapped[str]; ltv: Mapped[int]; dpd: Mapped[int]
    maturity: Mapped[date]

class Case(Base):
    id: Mapped[str] = mapped_column(primary_key=True)            # WL-2026-0118
    level: Mapped[CaseLevel]                                     # counterparty | group
    counterparty_id: Mapped[str | None]
    group_id: Mapped[str | None]
    cascade: Mapped[bool]
    selected_facility_ids: Mapped[list[str]] = mapped_column(ARRAY(String))
    status: Mapped[CaseStatus]
    flag: Mapped[CaseFlag]
    reason: Mapped[str]
    since_date: Mapped[date | None]
    pd_rating: Mapped[str]
    zone: Mapped[Zone]
    owner_id: Mapped[str]
    approver_id: Mapped[str | None]
    created_at: Mapped[datetime]; updated_at: Mapped[datetime]

class MonthlyReview(Base):
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    case_id: Mapped[str] = mapped_column(ForeignKey("case.id"))
    month: Mapped[str]                                           # YYYY-MM
    trend: Mapped[ReviewTrend]
    commentary: Mapped[str]
    risk_assessment: Mapped[str]
    submitted_by_id: Mapped[str]; submitted_on: Mapped[datetime]
    approved_by_id: Mapped[str | None]
    outcome: Mapped[str]                                         # approved | rework | pending

class Escalation(Base):
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    case_id: Mapped[str] = mapped_column(ForeignKey("case.id"), unique=True)
    trigger_type: Mapped[EscalationTrigger]
    reason: Mapped[str]
    triggered_on: Mapped[datetime]
    triggered_by: Mapped[str]
    severity: Mapped[Severity]
    signals: Mapped[dict] = mapped_column(JSONB)                 # [{label,before,after,direction}]
    resolved: Mapped[bool] = mapped_column(default=False)
    resolved_on: Mapped[datetime | None]
    resolved_by_id: Mapped[str | None]
    resolved_direction: Mapped[str | None]
    directions: Mapped[list["CRODirection"]] = relationship()

class CRODirection(Base):
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    escalation_id: Mapped[UUID] = mapped_column(ForeignKey("escalation.id"))
    ts: Mapped[datetime]
    actor_id: Mapped[str]
    direction_id: Mapped[str]                                    # maintain | tighten | rerate | handover | closure | custom
    direction_label: Mapped[str]
    note: Mapped[str]

class AuditEntry(Base):
    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    case_id: Mapped[str] = mapped_column(ForeignKey("case.id"))
    ts: Mapped[datetime]; actor_id: Mapped[str]
    action: Mapped[str]; note: Mapped[str]

class User(Base):
    id: Mapped[str] = mapped_column(primary_key=True)            # j.rivera
    name: Mapped[str]; initials: Mapped[str]
    role: Mapped[UserRole]
    division: Mapped[str]; region: Mapped[str]
    email: Mapped[str] = mapped_column(unique=True)
    status: Mapped[str]
```

Enums mirror the prototype: `CaseStatus { draft, pending, rework, update_req, approved, declined, handover, closure_pending, closed }`, `CaseFlag { green, amber, orange, red }`, `Zone { green, red }`, `ReviewTrend { improving, stable, deteriorating }`, `EscalationTrigger { material_change, severity_threshold, prolonged }`, `Severity { high, medium, low }`, `UserRole { case_owner, senior_case_owner, approver, head_credit_risk, risk_committee, relationship_manager, risk_analyst, compliance, data_steward, auditor, recovery_officer, group_approver, cro }`.

## FastAPI surface

All endpoints under `/api/v1`. JWT bearer required except `/health`. CORS allows the Next.js origin only. OpenAPI exposed at `/api/v1/openapi.json` — frontend regenerates the typed client from this in CI.

```
GET    /health
GET    /me

# Reference data
GET    /reference/reasons
GET    /reference/statuses
GET    /reference/hierarchy

# Cases
GET    /cases?status=&flag=&division=&owner=&search=&page=&page_size=
POST   /cases                                       # draft
GET    /cases/{id}
PATCH  /cases/{id}
POST   /cases/{id}/submit                           # draft → pending
POST   /cases/{id}/decide                           # pending → approved|rework|declined  (approver)
POST   /cases/{id}/closure                          # approved → closure_pending          (owner)
POST   /cases/{id}/closure/decide                   # closure_pending → closed|approved   (approver)
POST   /cases/{id}/scope-change                     # propose
POST   /cases/{id}/scope-change/decide              # approve / decline scope change
GET    /cases/{id}/audit
GET    /cases/{id}/facilities

# Monthly Reviews
GET    /reviews/queue
POST   /cases/{id}/reviews                          # submit current month
POST   /reviews/{id}/approve
POST   /reviews/{id}/rework

# Escalations  ← User Story 7
GET    /escalations?trigger=
GET    /cases/{id}/escalation
POST   /cases/{id}/escalation                       # manual escalate
POST   /cases/{id}/escalation/direction             # CRO logs direction → resolves escalation

# Users
GET    /users?role=&division=&region=&search=
GET    /users/{id}
```

## Workflow rules — enforced by `api/`

### Status machine (in `case_service.py`)
```
draft → pending → (approved | rework | declined)
approved → update_req → pending           (scope change re-review)
approved → closure_pending → (closed | approved)
approved → handover                        (recovery routing)
```
- Only the case **owner** can `submit` and `closure`.
- Only an **approver** can `decide` and `closure/decide`.
- `update_req` automatically becomes `pending` once the owner re-submits.
- Every transition appends an `AuditEntry`.

### Monthly Review (User Story 3)
- Required for every active case (`status not in {draft, closed, declined}`).
- Deadline: last business day of the month + 2 business days. After deadline → `overdue`.
- Block status transitions while overdue.
- `trend`, `commentary`, `risk_assessment` all required.

### Escalation Engine (User Story 7)

**Auto-triggers** — `api/app/jobs/escalation_engine.py`, scheduled nightly via APScheduler:

1. **`material_change`** — flag jumps two severity levels in 30 days OR PD downgrade ≥ 2 notches in 90 days.
2. **`severity_threshold`** — `flag == 'red'` AND `dpd >= 30`.
3. **`prolonged`** — `tenure_days > 180` AND any `deteriorating` trend in the last three monthly reviews (or three `stable` without exit-criteria progress).

When fired, create/update an `Escalation` row with `triggered_by = "Auto-trigger · <Engine>"` and a `signals` JSONB snapshot. Manual escalation has the same shape but `triggered_by` is the user id.

**CRO review** — `POST /cases/{id}/escalation/direction`:

Request body:
```json
{ "direction_id": "tighten", "note": "Increase reporting cadence to weekly until Q2 close." }
```

Service contract:
1. Verify caller's role is `cro`.
2. Verify the escalation exists, is not resolved, and the case is not closed/declined.
3. Validate `direction_id ∈ { maintain, tighten, rerate, handover, closure, custom }`.
4. Validate `len(note) >= 10`.
5. Insert `CRODirection` row.
6. Insert `AuditEntry` (`action="CRO direction logged"`).
7. Set `escalation.resolved = True`, `resolved_on = now()`, `resolved_by_id`, `resolved_direction`.
8. **Do not mutate `case.status`** — case returns to its normal workflow.

Return the updated `Escalation` with `directions[]` populated. The frontend toasts "Direction logged — case returned to normal workflow."

## RBAC — enforced server-side

| Capability | Roles |
|---|---|
| Open / edit case | case_owner, senior_case_owner |
| Submit for approval | case owner of that case |
| Approve / decline / rework | approver, head_credit_risk |
| Submit closure | case owner |
| Approve closure | approver |
| File monthly review | case owner |
| Approve monthly review | approver |
| **View CRO Escalations queue** | **cro, head_credit_risk, risk_committee** |
| **Log CRO direction** | **cro only** |
| Admin (users, thresholds) | admin |
| Read-only | auditor (everywhere) |

Implement as a FastAPI dependency:
```python
def require_roles(*roles: UserRole):
    def _dep(user: CurrentUser = Depends(current_user)):
        if user.role not in roles: raise HTTPException(403)
        return user
    return _dep
```

Hide UI affordances on the frontend based on `session.user.role`, but **always** re-check on the server.

## Audit trail

Every mutation appends an `AuditEntry`. The `audit.py` service is the single writer — all routers call it. Surface the trail on the case detail page, chronologically. Mandatory fields: `ts`, `actor`, `action`, `note`. The CRO direction log writes its own row in `cro_direction` **and** an `audit_entry` so the full case timeline is complete.

## Frontend ↔ API integration

1. `api/` exposes OpenAPI at `/api/v1/openapi.json`.
2. `web/` runs `pnpm gen:api` (CI step + pre-commit) to regenerate `web/lib/api/types.ts` via `openapi-typescript`.
3. All HTTP calls go through `web/lib/api-client.ts` — typed by the generated schema. No untyped `fetch` calls anywhere.
4. NextAuth issues a JWT; `web/` attaches it as `Authorization: Bearer <token>`. FastAPI verifies with the JWKS from the identity provider.
5. Errors use a shared shape: `{ "error": { "code": "string", "message": "string", "details": {} } }`. Map them to toasts and form errors.

## Replicating the HTML mocks — file map

| Mock | Recreate as |
|---|---|
| `CreditWatchlist.html` shell | `web/app/layout.tsx` + `web/components/shell/*` |
| `src/app.jsx` (router + nav + tweaks) | `web/app/layout.tsx`, `components/shell/SideNav.tsx`, `components/shell/Topbar.tsx`. **Drop the Tweaks panel.** |
| `src/dashboard.jsx` | `web/app/(workspace)/dashboard/page.tsx` |
| `src/case-list.jsx` | `web/app/(workspace)/cases/page.tsx` + `components/cases/{Filters,GalleryView,TableView,Pagination}.tsx` |
| `src/case-view.jsx` | `web/app/(workspace)/cases/[id]/page.tsx` (RSC for read; client for edit) |
| `src/new-case.jsx` | `web/app/(workspace)/new/page.tsx` (multi-step wizard, RHF + Zod) |
| `src/review.jsx` | `web/app/(workspace)/review/page.tsx` |
| `src/monthly-review.jsx` | `web/app/(workspace)/monthly/page.tsx` |
| `src/cro-review.jsx` | `web/app/(workspace)/cro/page.tsx` ← **User Story 7** |
| `src/mi-admin.jsx` | `web/app/(insights)/mi/page.tsx` and `web/app/(settings)/admin/page.tsx` |
| `src/icons.jsx` | replace with `lucide-react`; keep names (`Icon.escalate` → `<TriangleAlert />`) |
| `src/data.jsx` | `api/scripts/seed.py` — keep IDs identical so screenshots line up |

## Testing requirements

### `api/` (pytest + Testcontainers)
- Status-machine transitions (every legal + illegal edge).
- Escalation auto-trigger predicates against synthetic fixtures.
- Monthly-review SLA arithmetic (last business day + 2 BD).
- RBAC: every endpoint × every role.
- Audit-write coverage: every mutating endpoint produces ≥ 1 audit row.

### `web/` (Vitest + RTL)
- Every form's validation paths.
- Every status-pill / flag-chip / zone-badge token mapping renders against the design.

### e2e (Playwright, runs against full docker-compose stack)
1. Open a case → submit → approve → file monthly review → approve.
2. Auto-escalation: seed a red/30dpd case, run `escalation_engine` on demand, assert it appears in `/cro`.
3. CRO logs each of the six directions; assert audit + `escalation.resolved`.
4. Closure flow: request → approve → case becomes read-only.
5. RBAC: `case_owner` cannot reach `/cro`; non-CRO with view rights sees the queue but no Submit.

## Definition of done for User Story 7

- [ ] `POST /cases/{id}/escalation/direction` exists, role-gated to `cro`, validates the six direction ids and the 10-char note minimum.
- [ ] On success: `cro_direction` row inserted, `escalation.resolved=true`, `audit_entry` row inserted, `case.status` unchanged.
- [ ] Nightly `escalation_engine` job populates escalations from the three trigger predicates and is idempotent.
- [ ] `/cro` route renders for `cro | head_credit_risk | risk_committee`; 403 for others.
- [ ] Manual-escalation endpoint exists and is callable from the case detail page.
- [ ] Direction form: 6 options, justification ≥ 10 chars, submit disabled otherwise.
- [ ] Empty-state matches the mock ("No open escalations.").
- [ ] Light + dark themes both render correctly.
- [ ] Playwright covers the full flow.

## Local dev

```bash
docker compose up -d postgres redis
# api/
cd api && uv sync && alembic upgrade head && python scripts/seed.py
uvicorn app.main:app --reload --port 8000
# web/
cd web && pnpm install && pnpm gen:api && pnpm dev
```

`docker-compose.yml` brings up `postgres:16`, `redis:7`, `api` (uvicorn), `web` (next dev). `.env.example` documents every variable.

## Conventions

- File names: `kebab-case` for routes, `PascalCase.tsx` for components, `snake_case.py` for Python.
- One component per file in `web/`. Tailwind for styling; class names from the prototype (`.case-tile`, `.status-pill`, `.kpi-card`, `.section-title`, `.tree-row`, `.zone-badge`) preserved as `@apply` blocks in `globals.css` for grep-ability.
- All money formatted via shared `formatMoney(n)` in `web/lib/format.ts` (B/M/K thresholds — mirror `fmtMoney` in `src/data.jsx`); equivalent helper in `api/app/util/format.py` for emails / exports.
- ISO `YYYY-MM-DD` at API boundary; `date-fns` (web) and `pendulum` (api) for arithmetic.
- Never reach into another module's internals — go through the service layer (api) or the API client (web).

## Out of scope

- Tweaks panel, theme toggle in topbar (use OS preference + a profile setting).
- Mock-data generators (`generateBulkCases`, `genUsers`).
- Anything not in `screenshots/`.
