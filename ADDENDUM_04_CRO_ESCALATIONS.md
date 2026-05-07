# Addendum 04 — CRO Escalations page rebuild (final)

> Read **after** `CLAUDE.md`, `CLAUDE_CODE_PROMPT.md`, `ADDENDUM_01..03`. **This addendum supersedes Addendum 02 Part B** for any disagreement on the CRO Escalations page. The previous build still ships an **empty CRO Escalations page**; this document is the single, complete spec to fix it.
>
> **Source of truth:** `src/cro-review.jsx` (the `CROReview`, `EscalationTile`, `EscalationDetail`, `CRODirectionForm`, `CaseSnapshot` components) plus the data shape in `src/data.jsx` (lines 545–645). **Visual bar:** `screenshots/06-cro-escalations.png`. **Treat this as Phase 4.1B**, run after Phase 4.1A (Monthly Review fixes) lands.

---

## 0 · TL;DR for the build

The page is a **route**, not a tab. It loads `GET /api/v1/escalations` once. It renders a header strip, a trigger-filter chip strip, then a **two-column layout** (`grid-template-columns: 340px 1fr`) where the left column is a tile gallery of escalated cases and the right column is a stack of three cards (detail, direction-form, case-snapshot). Selecting a tile drives the right column. Submitting a direction resolves the escalation and pops the case from the queue.

If the page is empty in the current build, the most likely root causes are: (a) the route isn't registered, (b) `escalatedCases()` returns nothing because `case.escalation` is never seeded server-side, (c) the component is registered but `MIReporting` or `Admin` is being rendered in its slot, (d) the API returns 200 with `[]` because the seed migration didn't run. Fix all four below.

---

## 1 · Route + nav wiring

- Route: `/cro-escalations` (kebab-case to match other pages).
- Nav item: `CRO Escalations` under the **Workspace** section, **only visible to roles** `ROLE_CRO`, `ROLE_HEAD_OF_CREDIT`, `ROLE_RISK_COMMITTEE`. For other roles, hide the nav entry; if they hit the URL directly, return 403 with `Access denied` page.
- Badge: hot-red `.badge.hot` showing the open-escalation count for the current user; pulled from `GET /api/v1/escalations/count`.

```jsx
<button className={`nav-item ${active === "cro" ? "is-on" : ""}`} onClick={() => go("cro")}>
  {Icon.alert} CRO Escalations
  {openCount > 0 && <span className="badge hot">{openCount}</span>}
</button>
```

In the route table (`go("cro")`), render `<CROReview ... />` and **only** `<CROReview ... />`. Do not fall through to `<MIReporting>` or `<Admin>`.

---

## 2 · Data model (already in `data.jsx`, confirm DB matches)

```ts
type Escalation = {
  triggerType: "material-change" | "severity-threshold" | "prolonged";
  triggeredOn:  string;          // YYYY-MM-DD
  triggeredBy:  string;          // actor or auto-trigger label
  reason:       string;          // why this case escalated, ≤ 400 chars
  severity:     "high" | "medium" | "low";
  signals:      Signal[];        // 2–6 entries
  directions:   CRODirection[];  // empty until first direction logged
  resolved?:    boolean;         // true after a direction is submitted
  resolvedOn?:  string;
  resolvedBy?:  string;
  resolvedDirection?: string;    // direction id
};

type Signal = {
  label:     string;             // "Flag" | "DPD" | "PD" | "LTV" | "Trend" | "Tenure"
  before:    string;
  after:     string;
  direction: "up" | "down" | "flat";
};

type CRODirection = {
  ts:             string;        // "YYYY-MM-DD HH:MM"
  actor:          string;        // "S. Chen, CRO"
  directionId:    string;        // "maintain" | "tighten" | "rerate" | "handover" | "closure" | "custom"
  directionLabel: string;
  note:           string;        // ≥ 10 chars, mandatory
};
```

`isEscalated(c)` and `escalatedCases(list)` already encode the open-escalation rule; the API endpoint must return the same set.

### Seed data

If the DB is empty, run a one-shot seed that mirrors `data.jsx` lines 575–615:

| Case ID | Trigger | Severity | Reason (verbatim) |
|---|---|---|---|
| `WL-2025-0398` | severity-threshold | high | Flag escalated to Severe and DPD reached 47 across both ABL and Real-Estate Term Loan. Combined exposure of $118M crosses the CRO-level threshold. |
| `WL-2026-0019` | material-change | high | Two consecutive deteriorating monthly reviews and a ratings downgrade following sponsor liquidity event. Project SPVs now drawing on liquidity reserve. |
| `WL-2025-0211` | prolonged | medium | Counterparty has remained on watch for 278 days. Last three monthly reviews flagged as Stable with no exit-criteria breach — exceeds the 180-day governance threshold without resolution. |

Plus **auto-escalate any case** where `flag = red AND dpd >= 30 AND status NOT IN (closed, draft, declined)`. Cap at 4 auto-escalations to keep the queue meaningful.

---

## 3 · API contracts

```
GET  /api/v1/escalations?trigger=
       → Escalation[] joined with case fields:
         { id, entity, group, industry, domicile, owner, approver,
           flag, status, exposure, pdRating, dpd, ltv, sinceDate, lastUpdate,
           reason as watchReason, monthlyReview.history,
           escalation: Escalation }
       Sort: severity rank (high=0, medium=1, low=2) ASC, then triggeredOn ASC.
       guards: ROLE_CRO | ROLE_HEAD_OF_CREDIT | ROLE_RISK_COMMITTEE.

GET  /api/v1/escalations/count
       → { open: int }   for the badge

GET  /api/v1/cases/{id}/escalation
       → Escalation     for deep-link refresh

POST /api/v1/cases/{id}/escalation/direction
       body: { directionId, note }
       guards: ROLE_CRO; case.escalation exists & not resolved
       → 200 { case, escalation: { ...with new direction appended, resolved=true } }
       side-effects:
         - append to escalation.directions
         - set escalation.resolved = true, resolvedOn = today, resolvedBy = caller
         - DO NOT change case.status
         - write AuditEntry(action="CRO direction logged", payload=direction)
         - emit notification to case.owner
```

The list endpoint is **one round-trip**: the case-header join means the page never re-fetches per tile selection.

---

## 4 · Page chrome

```jsx
<div className="page">
  <div className="page-h">
    <div>
      <h1 className="page-h-title">CRO Escalations</h1>
      <div className="page-h-sub">
        Senior Risk Management review · {n} open · {fmtMoney(totalExposure)} aggregate exposure
      </div>
    </div>
    <div className="page-h-grow" />
    <div className="page-h-actions">
      {sevHigh > 0 && <span className="chip tone-severe" style={{ fontSize: 11 }}>{sevHigh} high-severity</span>}
    </div>
  </div>
  ...
</div>
```

### Empty state (when `queue.length === 0`)

```jsx
<div className="card">
  <div className="card-b" style={{ textAlign: "center", padding: 56, color: "var(--ink-3)" }}>
    <div style={{ fontSize: 32, marginBottom: 8 }}>—</div>
    <div style={{ fontSize: 14, color: "var(--ink-2)" }}>No open escalations.</div>
    <div style={{ fontSize: 12, marginTop: 6 }}>
      Cases will appear here when severity thresholds, material changes or prolonged tenure trigger CRO review.
    </div>
  </div>
</div>
```

If the build is currently empty *because* the queue is genuinely empty, this is the screen you should see. If the screen is fully blank (no header, no card, no nav badge), the route or component isn't wired.

---

## 5 · Trigger-filter strip

A row of clickable chips above the gallery:

```jsx
<div className="row" style={{ gap: 6, marginBottom: 14, flexWrap: "wrap" }}>
  <FilterChip label="All triggers" count={queue.length} on={trig === "all"} onClick={() => setTrig("all")} />
  {Object.entries(ESCALATION_TRIGGERS).map(([k, meta]) => (
    <FilterChip key={k} label={meta.label} count={counts[k] || 0} cls={meta.cls}
      on={trig === k} disabled={!counts[k]} onClick={() => setTrig(k)} />
  ))}
</div>
```

- Active chip: `border: 1px solid currentColor`.
- Inactive: `border: 1px solid var(--line)`.
- Disabled (count=0): `opacity: 0.4`.
- Three triggers: `material-change` (severe tone), `severity-threshold` (severe tone), `prolonged` (warn tone).

---

## 6 · Two-column layout

```css
.cro-grid { display: grid; grid-template-columns: 340px 1fr; gap: 16px; }
```

### 6.1 Left column — tile gallery

For each escalated case render an `<EscalationTile>`:

```jsx
<div className={`case-tile ${active ? "is-active" : ""}`}
     style={{ borderLeft: `3px solid ${e.severity === "high" ? "var(--severe)" : "var(--warn)"}` }}>
  <div className="topline">
    <FlagChip f={c.flag} />
    <span className="name" style={{ flex: 1, fontSize: 13 }}>{c.entity}</span>
    <span className="id">{c.id}</span>
  </div>
  <div className="row" style={{ gap: 6, flexWrap: "wrap" }}>
    <span className={`chip ${trig.cls}`} style={{ fontSize: 10.5 }}>{trig.label}</span>
    <span className="chip mono" style={{ marginLeft: "auto", fontSize: 10.5 }}>{fmtMoney(c.exposure)}</span>
  </div>
  <div className="stats" style={{ paddingTop: 8 }}>
    <span className="k">Triggered</span><span className="v">{e.triggeredOn} · {days}d</span>
    <span className="k">DPD</span>
    <span className="v" style={{ color: c.dpd >= 30 ? "var(--severe)" : c.dpd > 0 ? "var(--warn-ink)" : "var(--ink)" }}>{c.dpd}</span>
  </div>
</div>
```

Active tile: `border-color: var(--accent); box-shadow: 0 0 0 3px oklch(0.65 0.15 270 / 0.15);` (use the existing `.case-tile.is-active` rule).

Empty filter state:
```jsx
<div className="muted" style={{ fontSize: 12, padding: 16, textAlign: "center", border: "1px dashed var(--line-2)", borderRadius: 6 }}>
  No escalations match this trigger.
</div>
```

### 6.2 Right column — three stacked cards

```jsx
<div className="col-stack">
  <EscalationDetail c={c} />
  <CRODirectionForm c={c} ... afterSubmit={advanceToNext} />
  <CaseSnapshot c={c} go={go} />
</div>
```

#### Card 1 — `<EscalationDetail>` (top-border severity rail)

- Card outer: `borderTop: 3px solid {sevColor}` where `sevColor = high → var(--severe)`, `medium → var(--warn)`.
- Header row: `<FlagChip>` · entity name · case id (mono muted) · `<StatusPill>` · trigger chip · right-aligned `Escalated {date} · {N}d ago · by {actor}`.
- **"Why this case escalated" banner:**
  ```jsx
  <div style={{
    padding: 12,
    background: e.severity === "high" ? "var(--severe-bg)" : "var(--warn-bg)",
    border: "1px solid", borderColor: sevColor, borderLeft: `3px solid ${sevColor}`,
    borderRadius: 6
  }}>
    <div style={{ fontSize: 10.5, textTransform: "uppercase", letterSpacing: "0.06em",
                  fontWeight: 600, color: sevColor, marginBottom: 6 }}>Why this case escalated</div>
    <div style={{ fontSize: 13, lineHeight: 1.55 }}>{e.reason}</div>
  </div>
  ```
- **KPI grid (3 cols × 2 rows)** — Exposure, PD Rating, DPD (severity-tinted), LTV, On Watch Since (small), Owner (small). Use the existing `<KPI>` component from `src/cro-review.jsx`.
- **Trigger signals** — auto-fit grid `minmax(180px, 1fr)`. Each cell: eyebrow label, then `before  ↓/↑/→  after` row. Down-arrow + after value in `var(--severe)` when `direction === "down"`; up-arrow + after in `var(--ok)` when `"up"`; flat dash when `"flat"`.
- **Recent monthly review trend strip** — only if `c.monthlyReview?.history?.length > 0`. Equal-width chips, `min-width: 76px`, background by trend (`improving → ok-bg`, `stable → bg-2`, `deteriorating → severe-bg`), capitalised trend label, mono month above.
- **Prior CRO directions on this escalation** — only if `e.directions?.length > 0`. Stack of cards listing direction label, ` · by {actor}`, mono right-aligned timestamp, then the note paragraph.

#### Card 2 — `<CRODirectionForm>`

Header `Log CRO Direction` · sub `Direction will be logged in the audit trail; case returns to its normal workflow.`

**Direction picker** — 3-column grid; one card per `CRO_DIRECTIONS` entry (six total). Card structure:

```jsx
<button className="trend-pick" onClick={() => setDirection(d.id)}
  style={{
    textAlign: "left", padding: "10px 12px", borderRadius: 6, cursor: "pointer",
    border: "1px solid", borderColor: on ? accent : "var(--line)",
    background: on ? "var(--surface)" : "var(--surface-2)",
    boxShadow: on ? `0 0 0 3px ${accent}25` : "none",
  }}>
  <div className="row" style={{ gap: 8 }}>
    <span style={{ width: 8, height: 8, borderRadius: "50%", background: accent, marginTop: 5 }} />
    <span style={{ fontSize: 12.5, fontWeight: 600 }}>{d.label}</span>
  </div>
  <div className="muted" style={{ fontSize: 11.5, marginTop: 4, lineHeight: 1.4, paddingLeft: 16 }}>{d.hint}</div>
</button>
```

Tone → accent colour mapping (use these exact tokens):

| `tone` | accent var |
|---|---|
| `ok` | `var(--ok)` |
| `warn` | `var(--warn)` |
| `severe` | `var(--severe)` |
| `accent` | `var(--accent)` |

The six entries (already in `CRO_DIRECTIONS`):

1. **Maintain on Watch** — tone `ok`. Hint: `Continue current monitoring cadence; no scope change.`
2. **Tighten Monitoring** — tone `warn`. Hint: `Increase reporting frequency to weekly; require independent review.`
3. **Mandate Rating Review** — tone `warn`. Hint: `Refer to credit risk for PD/LGD reassessment within 10 business days.`
4. **Recommend Handover** — tone `severe`. Hint: `Refer to Recovery; case should move into handover workflow.`
5. **Direct to Closure** — tone `ok`. Hint: `Conditions for exit substantively met; instruct owner to file closure.`
6. **Custom Direction** — tone `accent`. Hint: `Free-text direction (full justification required).`

**Note textarea** — 4 rows, helper `(min 10 chars · required)`, placeholder adapts to the selected direction's hint, falls back to `Select a direction above, then add justification…`.

**Footer**:
- Muted left line: `Logged as <strong>S. Chen, CRO</strong> · case returns to normal workflow on submit`.
- `Reset` (ghost), disabled when both fields empty.
- `Submit direction` (`btn-primary`), disabled until `direction && note.trim().length >= 10`.

**On submit** — POST `/api/v1/cases/{id}/escalation/direction`. On 200:

1. Append the new direction to local `escalation.directions`.
2. Set `escalation.resolved = true`.
3. Pop the case from `queue` and advance `activeId` to the next item.
4. Toast (use the existing `.toast` pattern): `✓ CRO direction logged for {c.entity} — case returned to workflow.` 4.5s.
5. **Do not** mutate `case.status`.

If the user has only one item in the queue and submits, the empty-state card from §4 should render.

#### Card 3 — `<CaseSnapshot>`

Header `Case context` · sub `{c.group} · {c.industry} · {c.domicile}`.

Body: 2-up grid:
- *Watch reason* (uppercase eyebrow) · `c.reason`.
- *Approver* (uppercase eyebrow) · `c.approver`.

Footer row: `Open full case →` (ghost, navigates to `/cases/[id]` with `window.__activeCase = c.id; go("case")`); right-aligned muted line `Last update {c.lastUpdate}`.

---

## 7 · Visual acceptance against `screenshots/06-cro-escalations.png`

- [ ] Header reads `CRO Escalations` 22px / 600 weight, sub reads exactly `Senior Risk Management review · {n} open · {money} aggregate exposure`.
- [ ] Trigger filter chip strip at the top, 6px gap; only one chip styled active at a time.
- [ ] Two columns at 1440px: 340px tile rail + flex-1 detail stack, 16px gap.
- [ ] Tile left border thickness exactly 3px in severity colour. Active tile additionally has the accent ring (`0 0 0 3px ...`).
- [ ] Detail card top border 3px in severity colour; banner uses `severe-bg`/`warn-bg` with matching 3px left bar.
- [ ] KPI grid is 3×2; mono numbers; DPD severity-tinted.
- [ ] Trigger-signal cells use `auto-fit minmax(180px, 1fr)`; arrows ↓/↑/→ coloured by direction.
- [ ] Monthly trend strip: equal-width chips, capitalised trend label, mono month.
- [ ] Direction picker is exactly 3 columns × 2 rows; selected card has the `0 0 0 3px {accent}25` ring.
- [ ] Submit button disables until valid; reset button disables when nothing to reset.
- [ ] Empty state card shows centered em-dash and the two helper lines verbatim.
- [ ] Dark mode renders without colour clashes (status banner ink readable on `severe-bg`).

---

## 8 · Tests

```python
# api/
def test_get_escalations_orders_high_first_then_oldest(): ...
def test_get_escalations_filters_by_trigger(): ...
def test_get_escalations_count_matches_list_length(): ...
def test_log_direction_appends_and_resolves(): ...
def test_log_direction_rejects_short_note(): ...
def test_log_direction_does_not_change_case_status(): ...
def test_log_direction_writes_audit_entry(): ...
def test_only_cro_can_log_direction(): ...
def test_role_guard_blocks_non_risk_users_from_list(): ...
```

```ts
// web/ Playwright
test("CRO sees populated queue on first load", ...);
test("filtering by trigger reduces tiles and preserves selection if still visible", ...);
test("clicking a tile updates all three right-column cards", ...);
test("direction submit advances queue and shows toast", ...);
test("after final submit, empty state renders", ...);
test("non-CRO user redirected from /cro-escalations", ...);
```

---

## 9 · Diagnostic checklist for the build team

If the page is **still** empty after this fix, walk these in order:

1. `curl /api/v1/escalations` — does it return `[]` or 200 with rows? If `[]`, run the seed migration in §2.
2. Network tab — does the page even hit the endpoint? If not, the route isn't wired. Check the router.
3. React tree — is `<CROReview>` mounted? If `<MIReporting>` or `<Admin>` is mounted in its slot, fix the route table.
4. Console — `escalatedCases is not a function` means `data.jsx` exports aren't loaded. Confirm script-tag order in `CreditWatchlist.html` matches the source.
5. RBAC — current user role. If non-CRO, the page should show 403, not blank.
6. `case.escalation` shape — if any field is missing the detail card crashes silently. Use the type definition in §2 as the contract.

---

## 10 · Hand back to Claude Code

Ask Claude Code to:

1. Read `ADDENDUM_04_CRO_ESCALATIONS.md` end-to-end, plus `src/cro-review.jsx`, the relevant section of `src/data.jsx` (lines 545–645), and `screenshots/06-cro-escalations.png`.
2. Run the **§9 diagnostic checklist** against the live build and tell me which step fails first — *before* writing code.
3. After my confirmation, ship as a single PR: API + seed migration + UI + tests + screenshot diff against `screenshots/06-cro-escalations.png`.
