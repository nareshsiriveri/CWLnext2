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

Open `CreditWatchlist.html` directly in a browser.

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
