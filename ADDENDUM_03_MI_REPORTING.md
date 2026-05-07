# Addendum 03 — MI & Reporting page rebuild

> Read **after** `CLAUDE.md`, `CLAUDE_CODE_PROMPT.md`, `ADDENDUM_01_NEW_CASE.md`, `ADDENDUM_02_MONTHLY_AND_CRO.md`. This addendum closes one defect:
>
> **MI & Reporting page renders empty — must be rebuilt to match `src/mi-admin.jsx` and `screenshots/07-mi-reporting.png`.**
>
> Source of truth: `src/mi-admin.jsx` (the `MIReporting` component). Treat this as **Phase 4.2**, run after Phase 4.1 lands, before Phase 5.

---

## Page chrome

- Title: **Management Information & Reporting**
- Subtitle: `Configurable global and local parameters · Trends · Data Quality`
- Header actions (right): `[cog] Configure parameters` (ghost), `[download] Export report` (ghost).
- Three top-level tabs (use the standard `.tabs` / `.tab` styles):
  1. **Trend & Development** (`trends`) — default
  2. **Data Quality** (`dq`)
  3. **Parameters** (`params`)

Tab state lives in URL (`?tab=trends|dq|params`) so deep links work.

---

## Tab 1 — Trend & Development

### KPI strip (4 cards across, `display: grid; grid-template-columns: repeat(4, 1fr); gap: 12`)

| Card | Value | Meta |
|---|---|---|
| Watchlist Coverage | `fmtMoney(SUM(case.exposure))` over all active cases | `total exposure on watch` |
| % of Book on Watch | `(watchlistExposure / totalBookExposure) * 100` formatted to 1dp + delta vs prior period | `vs. Q1` (or current period selector) |
| New Cases This Qtr | count of cases with `created_at` in current quarter | `+{delta} vs. prior qtr` |
| Avg Time to Resolve | mean `(resolved_at - created_at)` days for cases resolved in trailing 90 days | `trailing 90 days` |

**Delta convention:** `delta.up` is RED (`var(--severe)`), `delta.down` is GREEN (`var(--ok)`). Up = bad in risk land — invert the SaaS default.

### 2×2 chart grid (`grid-2`, gap 16, `marginTop: 16`)

**1. Watchlist Inflows / Outflows** (top-left)
- Card header: `Watchlist Inflows / Outflows`.
- Body: `<BarChart>` — 6 month buckets, bars in `var(--accent)`. Y-axis hidden, value labels above each bar in mono.
- Data shape: `[{ label: "Jan", inflow: 8, outflow: 5 }, …]` — render as paired bars (inflow accent, outflow `--ok`).

**2. Exposure by Division** (top-right)
- Card header: `Exposure by Division`.
- Body: vertical stack of rows, each row =
  - division name (flex 1, 12px)
  - mono `fmtMoney(divisionExposure)` right-aligned
  - 6px-tall `.bar` with `<i style={{ width: pct + "%" }}>` underneath
- Sort by exposure descending.

**3. Cases by Industry** (bottom-left)
- Card header: `Cases by Industry`.
- Body: row per industry, sorted by case count desc:
  - industry name (flex 1, 12.5px)
  - 120px-wide `.bar` (mid-row)
  - mono count, 32px right-aligned
  - top border on each row: `1px solid var(--line)`

**4. Resolution Distribution** (bottom-right)
- Card header: `Resolution Distribution`.
- Body: `<Donut>` chart on the left + legend list on the right (gap 24, align center).
- Donut segments and legend (these specific four buckets):
  | Flag dot class | Label | Color token |
  |---|---|---|
  | `flag-green` | Approved → Resolved | `var(--ok)` |
  | `flag-amber` | Approved → Active | `var(--warn)` |
  | `flag-orange` | Handover to Recovery | `var(--high)` |
  | `flag-red` | Default / Loss | `var(--severe)` |
- Legend rows: dot · label (flex 1) · mono count.

**`<BarChart>` and `<Donut>` are inline SVG components** — keep them simple, no chart library. See existing prototype for sizing (BarChart ~200px tall, Donut 120×120 with stroke ring segments).

### API

```
GET /api/v1/reporting/trends?period=YYYY-Qn
  → {
      kpis: { watchlist_coverage, pct_of_book, pct_of_book_delta, new_cases_qtr, new_cases_delta, avg_resolution_days },
      inflows: [{ month: "YYYY-MM", inflow: int, outflow: int }],
      exposure_by_division: [{ division, exposure }],
      cases_by_industry: [{ industry, count }],
      resolution_distribution: { resolved, active, recovery, loss }
    }
```

Single round-trip per page load. Cache for 60s on the server side.

---

## Tab 2 — Data Quality

Single card, full width.

- Card header: `Data Quality Issues` with `<span className="h-sub">{n} unresolved</span>` (right-aligned).
- Body: `<table className="table">` with columns:

| Header | Cell |
|---|---|
| ID | `.mono` (`DQ-001`) |
| Entity | plain |
| Issue | plain (free text) |
| Severity | `<span className="chip tone-...">` — `high → tone-severe`, `medium → tone-warn`, `low → tone-ok` |
| Action | `<button className="btn btn-ghost">Resolve</button>` |

**Issue catalog (server-detected, recompute hourly):**

- `Collateral valuation > 90 days old` (severity by exposure: ≥$50M → high, else medium)
- `Missing LEI` → medium
- `Industry classification mismatch` → low
- `Approver not assigned` → high
- `Owner inactive ≥ 30 days` → high
- `Monthly review never submitted` → medium
- `Exposure recorded as 0` → high
- `PD rating stale (> 365 days)` → medium

### API

```
GET  /api/v1/reporting/data-quality
  → DataQualityIssue[]   { id, case_id, entity, issue, severity, detected_at }
POST /api/v1/reporting/data-quality/{id}/resolve
  body: { note?: string }
  → 200 { resolved_at, resolved_by }
  guards: any role with case access; writes one AuditEntry
```

**Frontend acceptance**

- [ ] Table renders all unresolved issues, severity-tinted chips correct.
- [ ] `Resolve` opens an inline confirm (or modal with optional note); on success the row disappears and the count in `h-sub` decrements.
- [ ] Empty state if zero issues: centered card body with em-dash glyph and copy `No outstanding data-quality issues.`

---

## Tab 3 — Parameters

Two cards side-by-side (`grid-2`, gap 16).

### Left — Global Parameters

Card header: `Global Parameters`. Body is a `col-stack` of `label.f` form fields:

| Field | Control | Default |
|---|---|---|
| Watchlist exposure threshold | `<input className="input mono">` | `$50M` |
| DPD trigger (auto-flag) | `<input className="input mono">` | `14 days` |
| Review SLA (approver) | `<input className="input mono">` | `2 business days` |
| Default review frequency | `<select className="select">` Weekly / Monthly / Quarterly | `Monthly` |
| Material change Δexposure (auto-escalate) | `<input className="input mono">` | `25%` |
| Prolonged-tenure threshold | `<input className="input mono">` | `9 months` |

Footer row in the card body: `Cancel` (ghost) + `Save changes` (accent), only enabled when dirty.

### Right — Local Parameters (per division)

Card header: `Local Parameters (per division)`. Body: list of divisions (one row per).

Each row:
- Top border `1px solid var(--line)` (omit on first child).
- Division name (`fontWeight: 500, fontSize: 13`).
- Below it: row of three chips + `Edit` (ghost, right-aligned):
  - `Threshold: $25M`
  - `Cycle: Monthly`
  - `Approver: Head of CR`

Clicking `Edit` opens a modal with the same five fields as global, prefilled from the override. Save persists and replaces the chip values inline.

Divisions render dynamically from the user's accessible divisions; default seed: `Corporate Banking`, `Commercial Banking`, `Investment Banking`.

### API

```
GET  /api/v1/parameters/global                    → GlobalParameters
PUT  /api/v1/parameters/global                    → 200 GlobalParameters  (ROLE_ADMIN only)
GET  /api/v1/parameters/division/{division}       → DivisionParameters    (falls back to global where unset)
PUT  /api/v1/parameters/division/{division}       → 200 DivisionParameters (ROLE_ADMIN or division head)
```

Every PUT writes an `AuditEntry` with the diff (before/after JSON) on the `parameters` resource.

**Validation rules** — server-side, return 400 with field name on violation:
- `watchlist_threshold` ≥ 1,000,000.
- `dpd_trigger` ∈ [1, 90] days.
- `review_sla` ∈ [1, 10] business days.
- `material_change_pct` ∈ [5, 100].
- `prolonged_months` ∈ [3, 24].

---

## Visual acceptance against `screenshots/07-mi-reporting.png`

- [ ] Tabs strip uses standard `.tabs` styles (accent underline on active).
- [ ] KPI strip: 4 cards equal width, mono numbers, 24px value, deltas use up=red / down=green.
- [ ] Inflows bar chart bars in `var(--accent)`; Exposure-by-Division bars are 6px tall using `--bg-2` track + `--accent` fill.
- [ ] Cases-by-Industry: 120px inline bar between label and count.
- [ ] Donut: 4 segments, ok / warn / high / severe in that order, with legend right.
- [ ] Data Quality table: severity chips correct mapping (`high→severe`, `medium→warn`, `low→ok`).
- [ ] Parameters: two cards side by side; mono inputs for monetary/duration values.

---

## Tests

```python
# api/
def test_trends_kpis_match_seed_fixture(): ...
def test_trends_response_one_round_trip(): ...
def test_data_quality_lists_only_unresolved(): ...
def test_data_quality_resolve_writes_audit(): ...
def test_global_params_admin_only(): ...
def test_global_params_validation_rejects_low_threshold(): ...
def test_division_params_inherit_from_global(): ...
```

```ts
// web/ Playwright
test("MI page renders all four KPIs", ...);
test("switching tabs updates URL and content", ...);
test("resolving a DQ issue removes the row and decrements count", ...);
test("editing a global parameter persists after reload", ...);
test("editing a division override shows updated chip values inline", ...);
```

---

## Hand back to Claude Code

Ask Claude Code to:

1. Read `ADDENDUM_03_MI_REPORTING.md` end-to-end, plus `src/mi-admin.jsx` (the `MIReporting` component) and `screenshots/07-mi-reporting.png`.
2. Summarize the three tabs and the API contracts back to me — **do not code yet**.
3. After my confirmation, ship as one PR with API + UI + tests.
4. Provide: a Playwright trace, side-by-side screenshot vs `screenshots/07-…`, and the API contract diff.
